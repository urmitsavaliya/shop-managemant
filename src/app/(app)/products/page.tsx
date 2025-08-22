
"use client";

import { useState, useMemo } from "react"
import Image from "next/image"
import { useLiveQuery } from "dexie-react-hooks"
import Papa from "papaparse"
import { z } from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PlusCircle, MoreHorizontal, Edit, Trash2, FileUp, FileDown, Search } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

import { db } from "@/lib/db"
import { Product, ProductSchema } from "@/lib/schemas"
import { useAppStore } from "@/store/app"
import { useToast } from "@/hooks/use-toast"
import { ProductForm } from "@/components/app/products/product-form"
import { saveAs } from "file-saver"
import { formatCurrency } from "@/lib/utils";

export default function ProductsPage() {
  const { toast } = useToast();
  const { currentShopId } = useAppStore();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | undefined>(undefined);
  const [searchTerm, setSearchTerm] = useState("");

  const settings = useLiveQuery(() => db.settings.get('app'), []);
  const currency = settings?.currency ?? 'USD';

  const products = useLiveQuery(
    () => {
      if (!currentShopId) return [];
      if (searchTerm) {
        return db.products
          .where('shopId').equals(currentShopId)
          .and(product => product.name.toLowerCase().includes(searchTerm.toLowerCase()))
          .toArray();
      }
      return db.products.where('shopId').equals(currentShopId).toArray();
    },
    [currentShopId, searchTerm],
    []
  );

  const lowStockThreshold = useLiveQuery(() => db.settings.get('app').then(s => s?.lowStockThreshold ?? 10), [], 10);

  const handleAdd = () => {
    setSelectedProduct(undefined);
    setIsModalOpen(true);
  };

  const handleEdit = (product: Product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleDelete = async (productId: string) => {
    try {
      await db.products.delete(productId);
      toast({ title: "Product deleted", description: "The product has been successfully deleted." });
    } catch (error) {
      console.error("Failed to delete product:", error);
      toast({ variant: "destructive", title: "Error", description: "Failed to delete product." });
    }
  };
  
  const handleExport = () => {
    if (!products) return;
    const csv = Papa.unparse(products);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "products.csv");
  }
  
  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && currentShopId) {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: async (results) => {
          try {
            const parsedProducts = z.array(ProductSchema.omit({id: true, shopId: true})).parse(results.data);
            const productsToAdd = parsedProducts.map(p => ({
                ...p,
                id: crypto.randomUUID(),
                shopId: currentShopId,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            }));

            await db.products.bulkAdd(productsToAdd);
            toast({ title: "Import successful", description: `${productsToAdd.length} products imported.`});
          } catch(e) {
            console.error(e);
            toast({ variant: "destructive", title: "Import failed", description: "Please check the CSV file format and try again."});
          }
        },
      });
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <div>
              <CardTitle>Inventory</CardTitle>
              <CardDescription>Manage your products and inventory.</CardDescription>
            </div>
            <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search products..."
                    className="w-full appearance-none bg-background pl-8 shadow-none md:w-2/3 lg:w-1/2"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
            </div>
            <div className="flex gap-2">
               <input type="file" id="csv-import" accept=".csv" onChange={handleImport} className="hidden" />
               <Button size="sm" variant="outline" onClick={() => document.getElementById('csv-import')?.click()}>
                <FileUp className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap ml-1">Import</span>
               </Button>
               <Button size="sm" variant="outline" onClick={handleExport}>
                <FileDown className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap ml-1">Export</span>
               </Button>
              <Button size="sm" className="gap-1" onClick={handleAdd}>
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                  Add Product
                </span>
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {!currentShopId ? (
            <div className="text-center py-10 text-muted-foreground">
                <p>Please select a shop to view products.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="hidden w-[100px] sm:table-cell">
                    <span className="sr-only">Image</span>
                  </TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Brand</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products?.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="hidden sm:table-cell">
                      <Image
                        alt="Product image"
                        className="aspect-square rounded-md object-cover"
                        height="64"
                        src={`https://placehold.co/64x64.png?text=${product.name.charAt(0)}`}
                        width="64"
                        data-ai-hint="product image"
                      />
                    </TableCell>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell>{product.brand}</TableCell>
                    <TableCell>{formatCurrency(product.price, currency)}</TableCell>
                    <TableCell>
                      {product.quantity <= lowStockThreshold ? (
                        <Badge variant="destructive">Low Stock ({product.quantity})</Badge>
                      ) : (
                        product.quantity
                      )}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button aria-haspopup="true" size="icon" variant="ghost">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Toggle menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => handleEdit(product)}>
                            <Edit className="mr-2 h-4 w-4" /> Edit
                          </DropdownMenuItem>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="ghost" className="w-full justify-start text-red-500 hover:text-red-600 px-2 py-1.5 text-sm">
                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This will permanently delete this product. This action cannot be undone.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(product.id!)}>Delete</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
        <CardFooter>
          <div className="text-xs text-muted-foreground">
            Showing <strong>1-{products?.length ?? 0}</strong> of <strong>{products?.length ?? 0}</strong> products
          </div>
        </CardFooter>
      </Card>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedProduct ? "Edit Product" : "Add New Product"}</DialogTitle>
            <DialogDescription>
              {selectedProduct ? "Update the details of the product." : "Fill in the details to add a new product."}
            </DialogDescription>
          </DialogHeader>
          <ProductForm product={selectedProduct} onClose={() => setIsModalOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  )
}
