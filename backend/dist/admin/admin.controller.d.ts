import { AdminService } from './admin.service';
export declare class AdminController {
    private adminService;
    constructor(adminService: AdminService);
    getDashboardStats(): Promise<any>;
    getSalesChart(period?: string): Promise<any>;
    getTopProducts(limit?: number): Promise<any>;
    getRecentActivity(limit?: number): Promise<any>;
    getUserAnalytics(): Promise<any>;
    getSystemHealth(): Promise<any>;
}
