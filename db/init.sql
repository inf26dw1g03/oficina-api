CREATE DATABASE IF NOT EXISTS oficina_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;;
USE oficina_db;

CREATE TABLE clientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    nif VARCHAR(9) NOT NULL UNIQUE,
    telefone VARCHAR(20) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    data_registo TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE viaturas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id INT NOT NULL,
    matricula VARCHAR(15) NOT NULL UNIQUE,
    marca VARCHAR(50) NOT NULL,
    modelo VARCHAR(50) NOT NULL,
    ano INT NOT NULL,
    quilometragem INT NOT NULL DEFAULT 0,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE
);

CREATE TABLE intervencoes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    viatura_id INT NOT NULL,
    descricao VARCHAR(255) NOT NULL,
    data_entrada DATE NOT NULL,
    estado ENUM('pendente', 'em_curso', 'concluida', 'faturada') DEFAULT 'pendente',
    custo_mao_obra DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    FOREIGN KEY (viatura_id) REFERENCES viaturas(id) ON DELETE CASCADE
);

CREATE TABLE pecas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    referencia VARCHAR(30) NOT NULL UNIQUE,
    nome VARCHAR(100) NOT NULL,
    categoria VARCHAR(50) NOT NULL,
    preco_unitario DECIMAL(10,2) NOT NULL,
    stock INT NOT NULL DEFAULT 0
);

CREATE TABLE intervencao_pecas (
    intervencao_id INT NOT NULL,
    peca_id INT NOT NULL,
    quantidade INT NOT NULL DEFAULT 1,
    preco_aplicado DECIMAL(10,2) NOT NULL,
    PRIMARY KEY (intervencao_id, peca_id),
    FOREIGN KEY (intervencao_id) REFERENCES intervencoes(id) ON DELETE CASCADE,
    FOREIGN KEY (peca_id) REFERENCES pecas(id) ON DELETE RESTRICT
);