"use client";

import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

import { collection, getDocs, doc, updateDoc } from "firebase/firestore";
import { database } from "@/firebaseConfig";

type Product = {
  id: string;
  name: string;
  category: string;
  imageURL: string;
  price: number;
  originalPrice: number;
  brand: string;
  isNew: boolean;
  isSale: boolean;
  stock: number;
  rating: number;
  reviews: number;
};

const ITEMS_PER_PAGE = 6;

const StockComponent = () => {
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [addedStock, setAddedStock] = useState("");
  const [openModal, setOpenModal] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      const snap = await getDocs(collection(database, "products"));

      const data: Product[] = snap.docs.map((doc) => {
        const d = doc.data() as Omit<Product, "id">;
        return {
          id: doc.id,
          ...d,
        };
      });

      const lowStock = data.filter((item) => item.stock <= 5);
      setLowStockProducts(lowStock);
    };

    fetchProducts();
  }, []);

  const totalPages = Math.ceil(lowStockProducts.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const displayedProducts = lowStockProducts.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const handleAddStock = async () => {
    if (!selectedProduct || !addedStock) return;

    const newStock = selectedProduct.stock + parseInt(addedStock);

    await updateDoc(doc(database, "products", selectedProduct.id), {
      stock: newStock,
    });

    setLowStockProducts((prev) =>
      prev.map((p) =>
        p.id === selectedProduct.id ? { ...p, stock: newStock } : p
      )
    );

    setSelectedProduct(null);
    setAddedStock("");
    setOpenModal(false);
    alert("Stock updated!");
  };

  return (
    <div className="w-[85vw] mx-auto text-white bg-black min-h-screen p-10 rounded-2xl shadow-xl">
      <h1 className="text-4xl font-bold underline mb-8 text-white">
        Low Stock Products
      </h1>

      <Table className="rounded-xl overflow-hidden shadow-md">
        <TableCaption className="text-gray-400">
          Products with stock less than or equal to 5.
        </TableCaption>

        <TableHeader>
          <TableRow className="bg-neutral-800 hover:bg-neutral-800">
            <TableHead className="w-[200px] text-gray-300">Product</TableHead>
            <TableHead className="text-gray-300">Category</TableHead>
            <TableHead className="text-gray-300">Stock</TableHead>
            <TableHead className="text-right text-gray-300">Add</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {displayedProducts.length > 0 ? (
            displayedProducts.map((item) => (
              <TableRow
                key={item.id}
                className="hover:bg-neutral-800 transition-all duration-200"
              >
                <TableCell className="font-semibold text-white">
                  {item.name}
                </TableCell>

                <TableCell className="text-gray-300">
                  {item.category}
                </TableCell>

                <TableCell
                  className={`${item.stock <= 2 ? "text-red-500" : "text-yellow-400"
                    } font-medium`}
                >
                  {item.stock}
                </TableCell>

                <TableCell className="text-right">
                  <Button
                    size="icon"
                    variant="outline"
                    className="bg-green-600 hover:bg-green-700 text-white border-none"
                    onClick={() => {
                      setSelectedProduct(item);
                      setOpenModal(true);
                    }}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>

                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={4}
                className="text-center py-5 text-gray-400"
              >
                No low stock products found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>

        <TableFooter>
          <TableRow className="bg-neutral-800">
            <TableCell colSpan={3} className="font-semibold text-gray-300">
              Total Low Stock Products
            </TableCell>
            <TableCell className="text-right text-gray-300">
              {lowStockProducts.length}
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>

      {openModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-neutral-900 p-6 rounded-xl shadow-xl w-[350px]">
            <h2 className="text-xl font-bold mb-4 text-white">
              Add Stock – {selectedProduct?.name}
            </h2>

            <input
              type="number"
              value={addedStock}
              onChange={(e) => setAddedStock(e.target.value)}
              className="w-full p-2 rounded bg-neutral-800 text-white outline-none"
              placeholder="Enter amount"
            />

            <div className="flex justify-end gap-3 mt-5">
              <Button
                className="bg-gray-600 hover:bg-gray-700"
                onClick={() => {
                  setOpenModal(false);
                  setAddedStock("");
                }}
              >
                Cancel
              </Button>

              <Button
                className="bg-green-600 hover:bg-green-700"
                onClick={handleAddStock}
              >
                Add
              </Button>
            </div>
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-4 mt-6">
          <Button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
            className="bg-neutral-800 text-gray-200 hover:bg-neutral-700"
          >
            Previous
          </Button>

          <span className="text-gray-300 text-lg">
            {currentPage} / {totalPages}
          </span>

          <Button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((prev) => prev + 1)}
            className="bg-neutral-800 text-gray-200 hover:bg-neutral-700"
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};

export default StockComponent;
