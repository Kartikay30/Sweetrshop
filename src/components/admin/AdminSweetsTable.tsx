import { Sweet } from '@/lib/definitions';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { DeleteSweetButton } from './DeleteSweetButton';
import { EditSweetDialog } from './EditSweetDialog';
import { RestockSweetForm } from './RestockSweetForm';

export default function AdminSweetsTable({ sweets }: { sweets: Sweet[] }) {
  return (
    <div className="rounded-lg border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[80px]">Image</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Category</TableHead>
            <TableHead className="text-right">Price</TableHead>
            <TableHead className="text-right">Quantity</TableHead>
            <TableHead className="w-[250px]">Restock</TableHead>
            <TableHead className="text-right w-[120px]">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sweets.map((sweet) => (
            <TableRow key={sweet.id}>
              <TableCell>
                <Image
                  src={sweet.imageUrl}
                  alt={sweet.name}
                  width={48}
                  height={48}
                  className="rounded-md object-cover"
                  data-ai-hint={sweet.imageHint}
                />
              </TableCell>
              <TableCell className="font-medium">{sweet.name}</TableCell>
              <TableCell>
                <Badge variant="outline">{sweet.category}</Badge>
              </TableCell>
              <TableCell className="text-right">${sweet.price.toFixed(2)}</TableCell>
              <TableCell className="text-right">{sweet.quantity}</TableCell>
              <TableCell>
                <RestockSweetForm sweetId={sweet.id} />
              </TableCell>
              <TableCell className="text-right">
                <div className="flex gap-2 justify-end">
                  <EditSweetDialog sweet={sweet} />
                  <DeleteSweetButton sweetId={sweet.id} />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
