const express = require('express');
const cors = require('cors');
const path = require('path');
const YAML = require('yamljs');
const swaggerUi = require('swagger-ui-express');
require('dotenv').config();

const clientesRoutes = require('./routes/clientesRoutes');
const viaturasRoutes = require('./routes/viaturasRoutes');
const intervencoesRoutes = require('./routes/intervencoesRoutes');
const pecasRoutes = require('./routes/pecasRoutes');

const app = express();
app.use(cors());
app.use(express.json());

const swaggerDocument = YAML.load(path.join(__dirname, '../docs/openapi.yaml'));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.get('/', (req, res) => {
  res.json({
    projeto: 'API REST - Gestão de Oficina Automóvel (DW1 - UMAIA)',
    documentacao_openapi: 'http://localhost:3000/api-docs',
    endpoints: ['/api/clientes', '/api/viaturas', '/api/intervencoes', '/api/pecas']
  });
});

app.use('/api/clientes', clientesRoutes);
app.use('/api/viaturas', viaturasRoutes);
app.use('/api/intervencoes', intervencoesRoutes);
app.use('/api/pecas', pecasRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor a correr na porta ${PORT}`);
  console.log(`Swagger UI disponível em http://localhost:${PORT}/api-docs`);
});