const mongoose = require('mongoose');
require('dotenv').config();

class Database {
    constructor() {
        this.connectionState = {
            isConnected: false,
            isConnecting: false,
            reconnectAttempts: 0,
            maxReconnectAttempts: 5,
            reconnectInterval: 5000
        };
    }

    async connect() {
        if (this.connectionState.isConnected) {
            console.log('🔗 Already connected to MongoDB');
            return;
        }

        if (this.connectionState.isConnecting) {
            console.log('⏳ Connection to MongoDB already in progress...');
            return;
        }

        try {
            this.connectionState.isConnecting = true;
            
            const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/certificate-generator';
            
            console.log('🚀 Connecting to MongoDB...');
            
            await mongoose.connect(mongoUri, {
                useNewUrlParser: true,
                useUnifiedTopology: true,
                maxPoolSize: 10,
                serverSelectionTimeoutMS: 10000,
                socketTimeoutMS: 45000,
                family: 4,
                bufferCommands: false,
                bufferMaxEntries: 0
            });

            this.connectionState.isConnected = true;
            this.connectionState.isConnecting = false;
            this.connectionState.reconnectAttempts = 0;
            
            console.log('✅ Successfully connected to MongoDB');
            console.log(`📊 Database: ${mongoose.connection.db.databaseName}`);
            
            this.setupConnectionHandlers();
            
        } catch (error) {
            this.connectionState.isConnecting = false;
            console.error('❌ MongoDB connection error:', error.message);
            
            // Attempt reconnection
            if (this.connectionState.reconnectAttempts < this.connectionState.maxReconnectAttempts) {
                this.connectionState.reconnectAttempts++;
                console.log(`🔄 Attempting reconnection ${this.connectionState.reconnectAttempts}/${this.connectionState.maxReconnectAttempts} in ${this.connectionState.reconnectInterval/1000}s...`);
                
                setTimeout(() => {
                    this.connect();
                }, this.connectionState.reconnectInterval);
            } else {
                console.error('💥 Max reconnection attempts reached. Please check your MongoDB connection.');
                process.exit(1);
            }
        }
    }

    setupConnectionHandlers() {
        mongoose.connection.on('disconnected', () => {
            console.log('⚠️ MongoDB disconnected');
            this.connectionState.isConnected = false;
        });

        mongoose.connection.on('reconnected', () => {
            console.log('🔄 MongoDB reconnected');
            this.connectionState.isConnected = true;
        });

        mongoose.connection.on('error', (error) => {
            console.error('💥 MongoDB connection error:', error);
            this.connectionState.isConnected = false;
        });

        // Graceful shutdown
        process.on('SIGINT', async () => {
            try {
                await mongoose.connection.close();
                console.log('📴 MongoDB connection closed through app termination');
                process.exit(0);
            } catch (error) {
                console.error('Error during graceful shutdown:', error);
                process.exit(1);
            }
        });
    }

    async disconnect() {
        try {
            await mongoose.connection.close();
            this.connectionState.isConnected = false;
            console.log('📴 MongoDB connection closed');
        } catch (error) {
            console.error('Error closing MongoDB connection:', error);
        }
    }

    getConnectionState() {
        return {
            ...this.connectionState,
            readyState: mongoose.connection.readyState,
            host: mongoose.connection.host,
            port: mongoose.connection.port,
            name: mongoose.connection.name
        };
    }

    // Health check method
    async healthCheck() {
        try {
            const state = mongoose.connection.readyState;
            const states = {
                0: 'disconnected',
                1: 'connected',
                2: 'connecting',
                3: 'disconnecting'
            };

            return {
                status: states[state] || 'unknown',
                readyState: state,
                host: mongoose.connection.host,
                port: mongoose.connection.port,
                database: mongoose.connection.db?.databaseName,
                isHealthy: state === 1
            };
        } catch (error) {
            return {
                status: 'error',
                error: error.message,
                isHealthy: false
            };
        }
    }
}

// Create singleton instance
const database = new Database();

module.exports = database;
