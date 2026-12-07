const db = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const { marca, matricula, cliente_id } = req.query;
    let sql = 'SELECT v.*, c.nome AS proprietario_nome FROM viaturas v JOIN clientes c ON v.cliente_id = c.id WHERE 1=1';
    const params = [];
    if (marca) { sql += ' AND v.marca LIKE ?'; params.push(`%${marca}%`); }
    if (matricula) { sql += ' AND v.matricula LIKE ?'; params.push(`%${matricula}%`); }
    if (cliente_id) { sql += ' AND v.cliente_id = ?'; params.push(cliente_id); }
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao listar viaturas', detalhe: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT v.*, c.nome AS proprietario_nome FROM viaturas v JOIN clientes c ON v.cliente_id = c.id WHERE v.id = ?',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ erro: 'Viatura não encontrada' });
    const [intervencoes] = await db.query('SELECT * FROM intervencoes WHERE viatura_id = ?', [req.params.id]);
    res.json({ ...rows[0], intervencoes });
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao obter viatura', detalhe: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { cliente_id, matricula, marca, modelo, ano, quilometragem } = req.body;
    if (!cliente_id || !matricula || !marca || !modelo || !ano) {
      return res.status(400).json({ erro: 'Campos obrigatórios: cliente_id, matricula, marca, modelo, ano' });
    }
    const [result] = await db.query(
      'INSERT INTO viaturas (cliente_id, matricula, marca, modelo, ano, quilometragem) VALUES (?, ?, ?, ?, ?, ?)',
      [cliente_id, matricula, marca, modelo, ano, quilometragem || 0]
    );
    res.status(201).json({ id: result.insertId, cliente_id, matricula, marca, modelo, ano, quilometragem: quilometragem || 0 });
  } catch (err) {
    res.status(400).json({ erro: 'Erro ao registar viatura', detalhe: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { cliente_id, matricula, marca, modelo, ano, quilometragem } = req.body;
    const [result] = await db.query(
      'UPDATE viaturas SET cliente_id = ?, matricula = ?, marca = ?, modelo = ?, ano = ?, quilometragem = ? WHERE id = ?',
      [cliente_id, matricula, marca, modelo, ano, quilometragem, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ erro: 'Viatura não encontrada' });
    res.json({ id: Number(req.params.id), cliente_id, matricula, marca, modelo, ano, quilometragem });
  } catch (err) {
    res.status(400).json({ erro: 'Erro ao atualizar viatura', detalhe: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM viaturas WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ erro: 'Viatura não encontrada' });
    res.json({ mensagem: 'Viatura removida com sucesso' });
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao apagar viatura', detalhe: err.message });
  }
};