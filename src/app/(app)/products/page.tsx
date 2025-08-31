

"use client";

import { useState, useMemo, useEffect } from "react"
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
import { toast } from "sonner"
import { ProductForm } from "@/components/app/products/product-form"
import { saveAs } from "file-saver"
import { formatCurrency } from "@/lib/utils";
import { isAfter, subDays, format } from "date-fns";

const PRODUCTS_PER_PAGE = 15;

export default function ProductsPage() {
  const { currentShopId } = useAppStore();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | undefined>(undefined);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const settings = useLiveQuery(() => db.settings.get('app'), []);
  const currency = settings?.currency ?? 'USD';

  const { products, totalProducts } = useLiveQuery(async () => {
    if (!currentShopId) return { products: [], totalProducts: 0 };
    
    const collection = db.products.where('shopId').equals(currentShopId);

    const filteredCollection = searchTerm 
      ? collection.filter(product => 
          product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.barcode?.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : collection;
      
    const total = await filteredCollection.count();
    const productsData = await filteredCollection
      .offset((currentPage - 1) * PRODUCTS_PER_PAGE)
      .limit(PRODUCTS_PER_PAGE)
      .toArray();

    return { products: productsData, totalProducts: total };
  }, [currentShopId, searchTerm, currentPage], { products: [], totalProducts: 0 });

  useEffect(() => {
    if (!products) return;
    const now = new Date();
    const expiryThreshold = subDays(now, -30); // 30 days from now

    products.forEach(p => {
        if(p.quantity <= (settings?.lowStockThreshold ?? 10)) {
            toast.warning(`Low Stock: ${p.name}`, {
                description: `Only ${p.quantity} left in stock.`,
                id: `low-stock-${p.id}`
            })
        }
        if (p.expiryDate && isAfter(new Date(p.expiryDate), now) && isAfter(expiryThreshold, new Date(p.expiryDate))) {
             toast.warning(`Expiry Alert: ${p.name}`, {
                description: `Product expires on ${format(new Date(p.expiryDate), 'PPP')}.`,
                id: `expiry-${p.id}`
            })
        }
    })

  }, [products, settings?.lowStockThreshold])

  const totalPages = Math.ceil(totalProducts / PRODUCTS_PER_PAGE);

  const handlePreviousPage = () => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  };

  const lowStockThreshold = settings?.lowStockThreshold ?? 10;
  const expiryWarningDays = settings?.expiryWarningDays ?? 30;
  const soonToExpireDate = subDays(new Date(), -expiryWarningDays);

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
      toast.success("Product deleted", { description: "The product has been successfully deleted." });
    } catch (error) {
      console.error("Failed to delete product:", error);
      toast.error("Error", { description: "Failed to delete product." });
    }
  };
  
  const handleExport = async () => {
    if (!currentShopId) return;
    toast.info("Preparing product data for export...");
    
    const productsToExport = await db.products.where('shopId').equals(currentShopId).toArray();

    if (productsToExport.length === 0) {
      toast.warning("No products to export.");
      return;
    }

    const dataForCsv = productsToExport.map(p => ({
        Name: p.name,
        Category: p.category,
        Price: p.price,
        Quantity: p.quantity,
        'GST %': p.gstPercentage,
        'SKU Code': p.sku,
        'Barcode': p.barcode,
        'Expiry Date': p.expiryDate ? format(new Date(p.expiryDate), 'yyyy-MM-dd') : ''
    }));
    
    const csv = Papa.unparse(dataForCsv);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "products.csv");
    toast.success("Products exported successfully.");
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

            await db.products.bulkAdd(productsToAdd as any);
            toast.success("Import successful", { description: `${productsToAdd.length} products imported.`});
          } catch(e) {
            console.error(e);
            toast.error("Import failed", { description: "Please check the CSV file format and try again."});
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
                    placeholder="Search by Name, SKU, or Barcode..."
                    className="w-full appearance-none bg-background pl-8 shadow-none md:w-2/3 lg:w-1/2"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                  />
                </div>
            </div>
            <div className="flex gap-2">
              <input type="file" id="csv-import" accept=".csv" onChange={handleImport} className="hidden" />
              <Button size="sm" variant="outline" onClick={() => document.getElementById('csv-import')?.click()}>
                <FileUp className="h-3.5 w-3.5 mr-1" />
                Import
              </Button>
              <Button size="sm" variant="outline" onClick={handleExport}>
                <FileDown className="h-3.5 w-3.5 mr-1" />
                Export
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
                  <TableHead>Price</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Status</TableHead>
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
                        src={product.imageUrl || `https://placehold.co/64x64.png?text=${product.name.charAt(0)}`}
                        width="64"
                        data-ai-hint="product image"
                      />
                    </TableCell>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell>{formatCurrency(product.price, currency)}</TableCell>
                    <TableCell>
                      {product.quantity}
                    </TableCell>
                    <TableCell>
                        {product.quantity <= lowStockThreshold && (
                            <Badge variant="destructive">Low Stock</Badge>
                        )}
                        {product.expiryDate && isAfter(soonToExpireDate, new Date(product.expiryDate)) && (
                             <Badge variant="warning" className="ml-2">Expires Soon</Badge>
                        )}
                         {product.quantity > lowStockThreshold && (!product.expiryDate || isAfter(new Date(product.expiryDate), soonToExpireDate)) && (
                             <Badge variant="secondary">In Stock</Badge>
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
                                <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive focus:text-destructive">
                                    <Trash2 className="mr-2 h-4 w-4" /> 
                                    <span>Delete</span>
                                </DropdownMenuItem>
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
                                <AlertDialogAction onClick={() => handleDelete(product.id!)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                 {products && products.length === 0 && (
                    <TableRow>
                        <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">
                            No products found.
                        </TableCell>
                    </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
        { totalProducts > 0 && (
            <CardFooter className="flex items-center justify-between">
            <div className="text-xs text-muted-foreground">
                Showing <strong>{(currentPage - 1) * PRODUCTS_PER_PAGE + 1}-{Math.min(currentPage * PRODUCTS_PER_PAGE, totalProducts)}</strong> of <strong>{totalProducts}</strong> products
            </div>
            <div className="flex items-center gap-2">
                <Button
                variant="outline"
                size="sm"
                onClick={handlePreviousPage}
                disabled={currentPage === 1}
                >
                Previous
                </Button>
                <Button
                variant="outline"
                size="sm"
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                >
                Next
                </Button>
            </div>
            </CardFooter>
        )}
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
