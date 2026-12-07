const db = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const { categoria, nome, preco_max } = req.query;
    let sql = 'SELECT * FROM pecas WHERE 1=1';
    const params = [];
    if (categoria) { sql += ' AND categoria LIKE ?'; params.push(`%${categoria}%`); }
    if (nome) { sql += ' AND nome LIKE ?'; params.push(`%${nome}%`); }
    if (preco_max) { sql += ' AND preco_unitario <= ?'; params.push(Number(preco_max)); }
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao listar peças', detalhe: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM pecas WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ erro: 'Peça não encontrada' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao obter peça', detalhe: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { referencia, nome, categoria, preco_unitario, stock } = req.body;
    if (!referencia || !nome || !categoria || preco_unitario === undefined) {
      return res.status(400).json({ erro: 'Campos obrigatórios: referencia, nome, categoria, preco_unitario' });
    }
    const [result] = await db.query(
      'INSERT INTO pecas (referencia, nome, categoria, preco_unitario, stock) VALUES (?, ?, ?, ?, ?)',
      [referencia, nome, categoria, preco_unitario, stock || 0]
    );
    res.status(201).json({ id: result.insertId, referencia, nome, categoria, preco_unitario, stock: stock || 0 });
  } catch (err) {
    res.status(400).json({ erro: 'Erro ao criar peça', detalhe: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { referencia, nome, categoria, preco_unitario, stock } = req.body;
    const [result] = await db.query(
      'UPDATE pecas SET referencia = ?, nome = ?, categoria = ?, preco_unitario = ?, stock = ? WHERE id = ?',
      [referencia, nome, categoria, preco_unitario, stock, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ erro: 'Peça não encontrada' });
    res.json({ id: Number(req.params.id), referencia, nome, categoria, preco_unitario, stock });
  } catch (err) {
    res.status(400).json({ erro: 'Erro ao atualizar peça', detalhe: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM pecas WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ erro: 'Peça não encontrada' });
    res.json({ mensagem: 'Peça removida com sucesso' });
  } catch (err) {
    res.status(400).json({ erro: 'Não é possível apagar peça associada a intervenções', detalhe: err.message });
  }
};