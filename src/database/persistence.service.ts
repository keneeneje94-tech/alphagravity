
import { Injectable, OnModuleDestroy, OnModuleInit, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Service to handle persistence for in-memory sql.js database.
 * It strictly saves/loads to a local file to mimic a real persistent DB.
 */
@Injectable()
export class PersistenceService implements OnModuleInit, OnModuleDestroy {
    private readonly logger = new Logger(PersistenceService.name);
    private readonly dbPath = path.resolve(process.cwd(), 'local.db');
    private SAVE_INTERVAL_MS = 10000; // Save every 10 seconds
    private saveInterval: NodeJS.Timeout;

    constructor(private dataSource: DataSource) { }

    async onModuleInit() {
        if (process.env.DB_TYPE !== 'sqlite') {
            return;
        }

        this.logger.log('Initializing Persistence Service for sql.js...');
        await this.loadDatabase();

        // Auto-save periodically
        // DISABLED FOR STABILITY: The sql.js export is causing crashes on some Windows environments.
        // We will rely on manual saving or 'OnModuleDestroy' only.
        /*
        this.saveInterval = setInterval(async () => {
            try {
                await this.saveDatabase();
            } catch (err) {
                this.logger.error('CRITICAL: Auto-save failed, but preventing crash.', err);
            }
        }, this.SAVE_INTERVAL_MS);
        */
    }


    async onModuleDestroy() {
        if (this.saveInterval) {
            clearInterval(this.saveInterval);
        }
        await this.saveDatabase();
    }

    /**
     * Loads the database file into memory if it exists.
     * Note: With TypeORM + sql.js, usually you provide the buffer at startup.
     * Since DataSource is already initialized, we might need to verify if we can hot-load.
     * 
     * However, standard sql.js TypeORM driver only accepts 'database' (buffer) in config.
     * Re-importing into an active connection isn't standard.
     * 
     * STRATEGY:
     * We will rely on the fact that we can just read the file and overwrite the db instance?
     * Actually, better approach for TypeORM sql.js:
     * Use the `DataSource` configuration to load it at startup.
     * 
     * BUT, since we already missed startup config in AppModule, 
     * this service serves mostly as the SAVER. 
     * The LOADER part needs to happen in AppModule's `useFactory`.
     */
    async loadDatabase() {
        // This is a placeholder. Loading must be done in AppModule before DataSource init.
        // We check existence here just for logging.
        if (fs.existsSync(this.dbPath)) {
            this.logger.log(`Found existing database at ${this.dbPath}`);
        } else {
            this.logger.log('No existing database found. Starting fresh.');
        }
    }

    async saveDatabase() {
        if (process.env.DB_TYPE !== 'sqlite') return;

        try {
            // Access the underlying sql.js driver
            if (!this.dataSource || !this.dataSource.driver) {
                this.logger.warn('DataSource or Driver not available yet.');
                return;
            }

            const driver = this.dataSource.driver as any;
            // console.log('DEBUG DRIVER KEYS:', Object.keys(driver)); 

            const dbInstance = driver.database || driver.databaseConnection;

            if (!dbInstance) {
                this.logger.warn('Could not access underlying sql.js instance to save.');
                return;
            }

            // Check if export exists
            if (typeof dbInstance.export !== 'function') {
                this.logger.warn(`dbInstance found but .export() is missing. Type: ${typeof dbInstance} Keys: ${Object.keys(dbInstance)}`);
                return;
            }

            // sql.js export returns a Uint8Array
            const data = dbInstance.export();

            const buffer = Buffer.from(data);

            fs.writeFileSync(this.dbPath, buffer);
            this.logger.debug(`Snapshot saved to ${this.dbPath} (${buffer.length} bytes)`);
        } catch (error) {
            this.logger.error('Failed to save database snapshot', error);
        }
    }
}

