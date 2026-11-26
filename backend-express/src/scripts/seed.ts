import { AppDataSource } from '../config/database';
import { User } from '../models/User';
import { Role } from '../models/Role';
import { Permission } from '../models/Permission';
import { Brand } from '../models/Brand';
import { Banner } from '../models/Banner';
import { hashPassword } from '../utils/helpers';

const seedDatabase = async () => {
  try {
    await AppDataSource.initialize();
    console.log('✅ Database connected for seeding');

    // Seed Roles
    const roleRepo = AppDataSource.getRepository(Role);
    const roles = [
      { name: 'customer', displayName: 'Customer', description: 'Default customer role' },
      { name: 'admin', displayName: 'Admin', description: 'System administrator' },
      { name: 'super_admin', displayName: 'Super Admin', description: 'Super administrator with full access' },
      { name: 'driver', displayName: 'Driver', description: 'Delivery driver' },
      { name: 'warehouse_manager', displayName: 'Warehouse Manager', description: 'Warehouse manager' },
    ];

    for (const roleData of roles) {
      const existing = await roleRepo.findOne({ where: { name: roleData.name } });
      if (!existing) {
        await roleRepo.save(roleRepo.create(roleData));
        console.log(`✅ Role created: ${roleData.name}`);
      }
    }

    // Seed Permissions
    const permissionRepo = AppDataSource.getRepository(Permission);
    const permissions = [
      { name: 'users:read', displayName: 'Read Users', resource: 'users', action: 'read', description: 'Read users' },
      { name: 'users:write', displayName: 'Write Users', resource: 'users', action: 'write', description: 'Write users' },
      { name: 'products:read', displayName: 'Read Products', resource: 'products', action: 'read', description: 'Read products' },
      { name: 'products:write', displayName: 'Write Products', resource: 'products', action: 'write', description: 'Write products' },
      { name: 'orders:read', displayName: 'Read Orders', resource: 'orders', action: 'read', description: 'Read orders' },
      { name: 'orders:write', displayName: 'Write Orders', resource: 'orders', action: 'write', description: 'Write orders' },
      { name: 'categories:read', displayName: 'Read Categories', resource: 'categories', action: 'read', description: 'Read categories' },
      { name: 'categories:write', displayName: 'Write Categories', resource: 'categories', action: 'write', description: 'Write categories' },
    ];

    for (const permData of permissions) {
      const existing = await permissionRepo.findOne({ where: { name: permData.name } });
      if (!existing) {
        await permissionRepo.save(permissionRepo.create(permData));
        console.log(`✅ Permission created: ${permData.name}`);
      }
    }

    // Seed Admin User
    const userRepo = AppDataSource.getRepository(User);
    const roleRepo2 = AppDataSource.getRepository(Role);
    const adminEmail = 'admin@skeystore.com';
    const existingAdmin = await userRepo.findOne({ where: { email: adminEmail }, relations: ['userRoles'] });
    if (!existingAdmin) {
      const adminPassword = await hashPassword('admin123');
      const adminRole = await roleRepo2.findOne({ where: { name: 'admin' } });
      const adminUser = userRepo.create({
        email: adminEmail,
        passwordHash: adminPassword,
        firstName: 'Admin',
        lastName: 'User',
        phone: '+251911000999',
        isActive: true,
        isVerified: true,
        isEmailVerified: true,
      });
      await userRepo.save(adminUser);

      // Assign admin role
      if (adminRole) {
        const userRoleRepo = AppDataSource.getRepository('UserRole');
        await userRoleRepo.save({
          userId: adminUser.id,
          roleId: adminRole.id,
        });
      }
      console.log('✅ Admin user created: admin@skeystore.com / admin123');
    }

    // Seed Brands
    const brandRepo = AppDataSource.getRepository(Brand);
    const brands = [
      { name: 'Fresh Farm', slug: 'fresh-farm', description: 'Local organic farm', isActive: true },
      { name: 'Golden Dairy', slug: 'golden-dairy', description: 'Premium dairy products', isActive: true },
      { name: 'Nature Best', slug: 'nature-best', description: 'Natural products', isActive: true },
      { name: 'Ethiopian Grains', slug: 'ethiopian-grains', description: 'Local grain products', isActive: true },
      { name: 'Pure Care', slug: 'pure-care', description: 'Personal care essentials', isActive: true },
      { name: 'Clean Home', slug: 'clean-home', description: 'Household cleaning products', isActive: true },
      { name: 'Snack World', slug: 'snack-world', description: 'Delicious snacks and treats', isActive: true },
      { name: 'Health Plus', slug: 'health-plus', description: 'Pharmacy and health products', isActive: true },
    ];

    for (const brandData of brands) {
      const existing = await brandRepo.findOne({ where: { slug: brandData.slug } });
      if (!existing) {
        await brandRepo.save(brandRepo.create(brandData));
        console.log(`✅ Brand created: ${brandData.name}`);
      }
    }

    // Seed Banners
    const bannerRepo = AppDataSource.getRepository(Banner);
    const banners = [
      { title: 'Summer Sale', description: 'Up to 50% off', imageUrl: 'https://images.unsplash.com/photo-1550989460-0adf9ea622e2?w=1200', position: 'home_top', sortOrder: 1, isActive: true },
      { title: 'Fresh Delivery', description: 'Get groceries in 10 min', imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200', position: 'home_top', sortOrder: 2, isActive: true },
      { title: 'Big Discounts', description: 'Save on essentials', imageUrl: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200', position: 'home_middle', sortOrder: 1, isActive: true },
      { title: 'New Arrivals', description: 'Check out fresh products', imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200', position: 'home_bottom', sortOrder: 1, isActive: true },
    ];

    for (const bannerData of banners) {
      const existing = await bannerRepo.findOne({ where: { title: bannerData.title } });
      if (!existing) {
        await bannerRepo.save(bannerRepo.create(bannerData));
        console.log(`✅ Banner created: ${bannerData.title}`);
      }
    }

    console.log(`\n🎉 Database seeding completed successfully!`);
    console.log(`🏷️ ${brands.length} brands created`);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  } finally {
    await AppDataSource.destroy();
  }
};

seedDatabase();
