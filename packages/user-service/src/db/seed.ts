import * as bcrypt from 'bcryptjs';
import { initSchema } from './schema';
import { Role } from '../models/Role';
import { User } from '../models/User';

async function seed(): Promise<void> {
  await initSchema();

  const roleDefs = [
    { name: 'admin', description: 'Администратор системы' },
    { name: 'marketing', description: 'Маркетолог' },
    { name: 'analyst', description: 'Аналитик' },
    { name: 'client', description: 'Клиент банка' },
  ];
  const roleByName = new Map<string, number>();
  for (const def of roleDefs) {
    const [role] = await Role.findOrCreate({ where: { name: def.name }, defaults: def });
    roleByName.set(role.name, role.id);
  }

  const userDefs = [
    {
      roleId: roleByName.get('admin')!,
      email: 'admin@bank.by',
      passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD ?? 'Admin123!', 10),
      firstName: 'Алексей',
      lastName: 'Админов',
      phone: '+375291000001',
      status: 'active',
    },
    {
      roleId: roleByName.get('marketing')!,
      email: 'marketing@bank.by',
      passwordHash: await bcrypt.hash(process.env.MARKETING_PASSWORD ?? 'Marketing123!', 10),
      firstName: 'Мария',
      lastName: 'Маркетова',
      phone: '+375291000002',
      status: 'active',
    },
    {
      roleId: roleByName.get('analyst')!,
      email: 'analyst@bank.by',
      passwordHash: await bcrypt.hash(process.env.ANALYST_PASSWORD ?? 'Analyst123!', 10),
      firstName: 'Анна',
      lastName: 'Аналитикова',
      phone: '+375291000003',
      status: 'active',
    },
  ];
  for (const def of userDefs) {
    const [user, created] = await User.findOrCreate({ where: { email: def.email }, defaults: def });
    if (!created) { user.passwordHash = def.passwordHash; user.roleId = def.roleId; user.status = 'active'; await user.save(); }
  }

  console.log('[user-service] seed done');
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
