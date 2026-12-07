const db = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const { nome, nif } = req.query;
    let sql = 'SELECT * FROM clientes WHERE 1=1';
    const params = [];
    if (nome) { sql += ' AND nome LIKE ?'; params.push(`%${nome}%`); }
    if (nif) { sql += ' AND nif = ?'; params.push(nif); }
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao listar clientes', detalhe: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const [clientes] = await db.query('SELECT * FROM clientes WHERE id = ?', [req.params.id]);
    if (clientes.length === 0) return res.status(404).json({ erro: 'Cliente não encontrado' });
    const [viaturas] = await db.query('SELECT * FROM viaturas WHERE cliente_id = ?', [req.params.id]);
    res.json({ ...clientes[0], viaturas });
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao obter cliente', detalhe: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { nome, nif, telefone, email } = req.body;
    if (!nome || !nif || !telefone || !email) {
      return res.status(400).json({ erro: 'Todos os campos são obrigatórios (nome, nif, telefone, email)' });
    }
    const [result] = await db.query(
      'INSERT INTO clientes (nome, nif, telefone, email) VALUES (?, ?, ?, ?)',
      [nome, nif, telefone, email]
    );
    res.status(201).json({ id: result.insertId, nome, nif, telefone, email });
  } catch (err) {
    res.status(400).json({ erro: 'Erro ao criar cliente', detalhe: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { nome, nif, telefone, email } = req.body;
    const [result] = await db.query(
      'UPDATE clientes SET nome = ?, nif = ?, telefone = ?, email = ? WHERE id = ?',
      [nome, nif, telefone, email, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ erro: 'Cliente não encontrado' });
    res.json({ id: Number(req.params.id), nome, nif, telefone, email });
  } catch (err) {
    res.status(400).json({ erro: 'Erro ao atualizar cliente', detalhe: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM clientes WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ erro: 'Cliente não encontrado' });
    res.json({ mensagem: 'Cliente removido com sucesso' });
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao apagar cliente', detalhe: err.message });
  }
};