import { User } from './user.entity';
export declare class UserRole {
    id: string;
    name: string;
    description: string;
    permissions: string[];
    createdAt: Date;
}
export declare class UserRoleAssignment {
    id: string;
    user: User;
    userId: string;
    role: UserRole;
    roleId: string;
    assignedBy: User;
    assignedAt: Date;
    expiresAt: Date;
}
