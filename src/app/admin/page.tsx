import { getSweets } from '@/lib/data';
import AdminSweetsTable from '@/components/admin/AdminSweetsTable';
import { AddSweetDialog } from '@/components/admin/AddSweetDialog';

export default async function AdminPage() {
  const sweets = await getSweets();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold font-headline text-primary">
            Admin Panel
          </h1>
          <p className="text-lg text-muted-foreground mt-1">
            Manage your sweet inventory.
          </p>
        </div>
        <AddSweetDialog />
      </div>
      <AdminSweetsTable sweets={sweets} />
    </div>
  );
}
