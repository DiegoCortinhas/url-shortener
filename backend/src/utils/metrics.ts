export class MetricsCollector {
    private static requestCount = 0;
    private static errorCount = 0;
    private static responseTimeSum = 0;
    private static startTime = Date.now();

    static incrementRequest(): void {
        this.requestCount++;
    }

    static incrementError(): void {
        this.errorCount++;
    }

    static addResponseTime(time: number): void {
        this.responseTimeSum += time;
    }

    static getMetrics() {
        const uptime = Math.floor((Date.now() - this.startTime) / 1000);
        const avgResponseTime = this.requestCount > 0
            ? this.responseTimeSum / this.requestCount
            : 0;

        return {
            uptime,
            requests: {
                total: this.requestCount,
                errors: this.errorCount,
                success: this.requestCount - this.errorCount,
                errorRate: this.requestCount > 0
                    ? ((this.errorCount / this.requestCount) * 100).toFixed(2)
                    : '0.00'
            },
            performance: {
                averageResponseTime: Math.round(avgResponseTime),
                memoryUsage: process.memoryUsage(),
                cpuUsage: process.cpuUsage()
            }
        };
    }

    static reset(): void {
        this.requestCount = 0;
        this.errorCount = 0;
        this.responseTimeSum = 0;
        this.startTime = Date.now();
    }
}