const supabase = require('../config/supabaseClient');
const bcrypt = require('bcrypt');
const { validationResult } = require('express-validator');

exports.createUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, email, password, age, role } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const { error } = await supabase.from('users').insert([
      { name, email, password: hashedPassword, age, role }
    ]);

    if (error) {
      if (error.code === '23505') {
        return res.status(409).json({ message: 'Email already exists' });
      }
      return res.status(500).json({ message: error.message });
    }

    res.status(201).json({ message: 'User created successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


exports.getAllUsers = async (req, res) => {
  const { data, error } = await supabase
    .from('users')
    .select('id, name, email, age, role, created_at');

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  res.json(data);
};


exports.getUserById = async (req, res) => {
  const { id } = req.params;

  const { data, error } = await supabase
    .from('users')
    .select('id, name, email, age, role, created_at')
    .eq('id', id)
    .single();

  if (error) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.json(data);
};


exports.updateUser = async (req, res) => {
  const { id } = req.params;
  const updates = { ...req.body };

  if (updates.password) {
    updates.password = await bcrypt.hash(updates.password, 10);
  }

  const { error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', id);

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  res.json({ message: 'User updated successfully' });
};


exports.deleteUser = async (req, res) => {
  const { id } = req.params;

  const { error } = await supabase
    .from('users')
    .delete()
    .eq('id', id);

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  res.json({ message: 'User deleted successfully' });
};
