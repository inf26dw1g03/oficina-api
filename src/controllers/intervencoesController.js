const db = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const { estado, viatura_id, data_entrada } = req.query;
    let sql = 'SELECT i.*, v.matricula, v.marca, v.modelo FROM intervencoes i JOIN viaturas v ON i.viatura_id = v.id WHERE 1=1';
    const params = [];
    if (estado) { sql += ' AND i.estado = ?'; params.push(estado); }
    if (viatura_id) { sql += ' AND i.viatura_id = ?'; params.push(viatura_id); }
    if (data_entrada) { sql += ' AND i.data_entrada = ?'; params.push(data_entrada); }
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao listar intervenções', detalhe: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT i.*, v.matricula, v.marca, v.modelo FROM intervencoes i JOIN viaturas v ON i.viatura_id = v.id WHERE i.id = ?',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ erro: 'Intervenção não encontrada' });

    const [pecas] = await db.query(
      `SELECT p.id, p.referencia, p.nome, ip.quantidade, ip.preco_aplicado, (ip.quantidade * ip.preco_aplicado) AS subtotal
       FROM intervencao_pecas ip JOIN pecas p ON ip.peca_id = p.id WHERE ip.intervencao_id = ?`,
      [req.params.id]
    );

    const totalPecas = pecas.reduce((acc, item) => acc + Number(item.subtotal), 0);
    const totalGeral = Number(rows[0].custo_mao_obra) + totalPecas;

    res.json({
      ...rows[0],
      pecas_aplicadas: pecas,
      total_pecas: Number(totalPecas.toFixed(2)),
      total_geral: Number(totalGeral.toFixed(2))
    });
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao obter intervenção', detalhe: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { viatura_id, descricao, data_entrada, estado, custo_mao_obra } = req.body;
    if (!viatura_id || !descricao || !data_entrada) {
      return res.status(400).json({ erro: 'Campos obrigatórios: viatura_id, descricao, data_entrada' });
    }
    const [result] = await db.query(
      'INSERT INTO intervencoes (viatura_id, descricao, data_entrada, estado, custo_mao_obra) VALUES (?, ?, ?, ?, ?)',
      [viatura_id, descricao, data_entrada, estado || 'pendente', custo_mao_obra || 0]
    );
    res.status(201).json({ id: result.insertId, viatura_id, descricao, data_entrada, estado: estado || 'pendente', custo_mao_obra: custo_mao_obra || 0 });
  } catch (err) {
    res.status(400).json({ erro: 'Erro ao criar intervenção', detalhe: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { viatura_id, descricao, data_entrada, estado, custo_mao_obra } = req.body;
    const [result] = await db.query(
      'UPDATE intervencoes SET viatura_id = ?, descricao = ?, data_entrada = ?, estado = ?, custo_mao_obra = ? WHERE id = ?',
      [viatura_id, descricao, data_entrada, estado, custo_mao_obra, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ erro: 'Intervenção não encontrada' });
    res.json({ id: Number(req.params.id), viatura_id, descricao, data_entrada, estado, custo_mao_obra });
  } catch (err) {
    res.status(400).json({ erro: 'Erro ao atualizar intervenção', detalhe: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM intervencoes WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ erro: 'Intervenção não encontrada' });
    res.json({ mensagem: 'Intervenção removida com sucesso' });
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao apagar intervenção', detalhe: err.message });
  }
};

exports.getPecasByIntervencao = async (req, res) => {
  try {
    const [pecas] = await db.query(
      `SELECT p.id, p.referencia, p.nome, ip.quantidade, ip.preco_aplicado, (ip.quantidade * ip.preco_aplicado) AS subtotal
       FROM intervencao_pecas ip JOIN pecas p ON ip.peca_id = p.id WHERE ip.intervencao_id = ?`,
      [req.params.id]
    );
    res.json(pecas);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao obter peças da intervenção', detalhe: err.message });
  }
};

exports.addPecaToIntervencao = async (req, res) => {
  try {
    const intervencaoId = req.params.id;
    const { peca_id, quantidade } = req.body;
    const qtd = Number(quantidade) || 1;

    const [pecas] = await db.query('SELECT preco_unitario, stock FROM pecas WHERE id = ?', [peca_id]);
    if (pecas.length === 0) return res.status(404).json({ erro: 'Peça não encontrada' });
    if (pecas[0].stock < qtd) return res.status(400).json({ erro: 'Stock insuficiente' });

    await db.query(
      `INSERT INTO intervencao_pecas (intervencao_id, peca_id, quantidade, preco_aplicado)
       VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE quantidade = quantidade + VALUES(quantidade)`,
      [intervencaoId, peca_id, qtd, pecas[0].preco_unitario]
    );
    await db.query('UPDATE pecas SET stock = stock - ? WHERE id = ?', [qtd, peca_id]);

    res.status(201).json({
      mensagem: 'Peça associada à intervenção com sucesso',
      intervencao_id: Number(intervencaoId),
      peca_id: Number(peca_id),
      quantidade: qtd,
      preco_aplicado: pecas[0].preco_unitario
    });
  } catch (err) {
    res.status(400).json({ erro: 'Erro ao associar peça', detalhe: err.message });
  }
};

exports.removePecaFromIntervencao = async (req, res) => {
  try {
    const { id, pecaId } = req.params;
    const [registos] = await db.query('SELECT quantidade FROM intervencao_pecas WHERE intervencao_id = ? AND peca_id = ?', [id, pecaId]);
    if (registos.length === 0) return res.status(404).json({ erro: 'Associação não encontrada' });

    await db.query('DELETE FROM intervencao_pecas WHERE intervencao_id = ? AND peca_id = ?', [id, pecaId]);
    await db.query('UPDATE pecas SET stock = stock + ? WHERE id = ?', [registos[0].quantidade, pecaId]);

    res.json({ mensagem: 'Peça removida da intervenção e stock reposto' });
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao remover peça', detalhe: err.message });
  }
};