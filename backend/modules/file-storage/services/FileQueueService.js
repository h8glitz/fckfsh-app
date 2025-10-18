const s3StorageService = require('./S3StorageService');
const logger = require('../../../config/winston').createModuleLogger({ module: 'file-storage' });

/**
 * File Queue Service
 * In-memory queue for files when S3 is unavailable
 * Automatically retries uploads when S3 becomes available
 */

class FileQueueService {
  constructor() {
    this.queue = []; // In-memory queue (upgradeable to Redis/DB)
    this.retryInterval = 60000; // Retry every 1 minute
    this.maxRetries = 3;
    this.isProcessing = false;
    this.processingTimer = null;
  }

  /**
   * Enqueue file for later upload
   * @param {Buffer} fileBuffer - File data
   * @param {Object} metadata - File metadata
   * @returns {Promise<Object>} - Queue item info
   */
  async enqueue(fileBuffer, metadata) {
    const queueItem = {
      id: `queue-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      fileBuffer,
      metadata,
      retries: 0,
      enqueuedAt: new Date(),
      lastAttemptAt: null,
      error: null,
    };

    this.queue.push(queueItem);

    logger.info(`[FileQueue] File enqueued: ${metadata.fileName} (queue size: ${this.queue.length})`);

    // Start processing queue if not already running
    if (!this.isProcessing) {
      this.startProcessing();
    }

    return {
      queueId: queueItem.id,
      queueSize: this.queue.length,
      message: 'File queued for S3 upload when available',
    };
  }

  /**
   * Start queue processing loop
   */
  startProcessing() {
    if (this.isProcessing) return;

    this.isProcessing = true;
    logger.info('[FileQueue] Started queue processing');

    this.processingTimer = setInterval(async () => {
      await this.processQueue();
    }, this.retryInterval);

    // Process immediately once
    this.processQueue();
  }

  /**
   * Stop queue processing
   */
  stopProcessing() {
    if (this.processingTimer) {
      clearInterval(this.processingTimer);
      this.processingTimer = null;
    }
    this.isProcessing = false;
    logger.info('[FileQueue] Stopped queue processing');
  }

  /**
   * Process queue - attempt to upload pending files
   */
  async processQueue() {
    if (this.queue.length === 0) {
      logger.info('[FileQueue] Queue is empty');
      return;
    }

    logger.info(`[FileQueue] Processing queue (${this.queue.length} items)...`);

    const itemsToProcess = [...this.queue]; // Copy to avoid mutation during iteration

    for (let i = 0; i < itemsToProcess.length; i++) {
      const item = itemsToProcess[i];

      try {
        // Test S3 connection first
        const s3Available = await s3StorageService.testConnection();
        
        if (!s3Available) {
          logger.info('[FileQueue] S3 unavailable, skipping queue processing');
          break; // Don't process more items if S3 is down
        }

        // Attempt upload
        const result = await s3StorageService.upload(item.fileBuffer, item.metadata);

        logger.info(`[FileQueue] Successfully uploaded ${item.metadata.fileName} from queue`);

        // Remove from queue on success
        this.queue = this.queue.filter(q => q.id !== item.id);

        // Optionally: Save File record to DB here if needed
        // await this.saveFileRecord(item.metadata, result);

      } catch (error) {
        logger.error(`[FileQueue] Failed to upload ${item.metadata.fileName}:`, error.message);

        // Update retry count
        item.retries += 1;
        item.lastAttemptAt = new Date();
        item.error = error.message;

        // Move to dead letter queue if max retries exceeded
        if (item.retries >= this.maxRetries) {
          logger.error(`[FileQueue] Max retries exceeded for ${item.metadata.fileName}, moving to DLQ`);
          await this.moveToDLQ(item);
          this.queue = this.queue.filter(q => q.id !== item.id);
        }
      }
    }

    logger.info(`[FileQueue] Queue processing complete (${this.queue.length} items remaining)`);
  }

  /**
   * Move failed item to Dead Letter Queue (DLQ)
   * @param {Object} item - Queue item
   */
  async moveToDLQ(item) {
    // For MVP: just log it
    // In production: save to database table for manual review
    logger.error('[FileQueue] DLQ item:', {
      id: item.id,
      fileName: item.metadata.fileName,
      retries: item.retries,
      error: item.error,
      enqueuedAt: item.enqueuedAt,
    });

    // TODO: Save to database DLQ table
    // await FileQueue.create({ ...item, status: 'failed' });
  }

  /**
   * Get queue status
   * @returns {Object} - Queue statistics
   */
  getStatus() {
    return {
      queueSize: this.queue.length,
      isProcessing: this.isProcessing,
      items: this.queue.map(item => ({
        id: item.id,
        fileName: item.metadata.fileName,
        retries: item.retries,
        enqueuedAt: item.enqueuedAt,
        lastAttemptAt: item.lastAttemptAt,
        error: item.error,
      })),
    };
  }

  /**
   * Clear queue (for testing)
   */
  clearQueue() {
    this.queue = [];
    logger.info('[FileQueue] Queue cleared');
  }

  /**
   * Get queue size
   * @returns {number} - Number of items in queue
   */
  getQueueSize() {
    return this.queue.length;
  }
}

// Singleton instance
module.exports = new FileQueueService();


