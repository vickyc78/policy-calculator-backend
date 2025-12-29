const { Sequelize, DataTypes } = require('sequelize');

const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASS, {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: true,
});
const User = sequelize.define('User', { id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true }, email: { type: DataTypes.STRING, unique: true, allowNull: false }, passwordHash: { type: DataTypes.STRING, allowNull: false }, nameMasked: { type: DataTypes.STRING, allowNull: false }, dobMasked: { type: DataTypes.STRING, allowNull: false }, mobileMasked: { type: DataTypes.STRING, allowNull: false } }, { tableName: 'users' });

const Policy = sequelize.define('Policy', {
    type: { type: DataTypes.ENUM('Term', 'ULIP', 'Endowment'), allowNull: false },
    dobMasked: { type: DataTypes.STRING, allowNull: false },
    nameMasked: { type: DataTypes.STRING, allowNull: false },
    mobileMasked: { type: DataTypes.STRING, allowNull: false },
    sumAssured: { type: DataTypes.FLOAT, allowNull: false },
    termYears: { type: DataTypes.INTEGER, allowNull: false },
    premiumFrequency: { type: DataTypes.ENUM('Monthly', 'Yearly'), allowNull: false },
    premiumAmount: { type: DataTypes.FLOAT, allowNull: false },
    riders: { type: DataTypes.JSONB, allowNull: true },
    // encrypted fields (optional): store ciphertext if needed
    piiCiphertext: { type: DataTypes.TEXT, allowNull: true }
}, {
    tableName: 'policies'
});

const Illustration = sequelize.define('Illustration', { id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true }, year: { type: DataTypes.INTEGER, allowNull: false }, age: { type: DataTypes.INTEGER, allowNull: false }, annualPremium: { type: DataTypes.INTEGER, allowNull: false }, premiumPaidToDate: { type: DataTypes.INTEGER, allowNull: false }, projectedBenefit: { type: DataTypes.INTEGER, allowNull: false }, deathBenefit: { type: DataTypes.INTEGER, allowNull: false } }, { tableName: 'illustrations' }); Illustration.belongsTo(Policy, { foreignKey: 'policyId' }); Policy.hasMany(Illustration, { foreignKey: 'policyId' });

module.exports = { sequelize, User, Policy, Illustration };
