"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChefHat, Utensils, Clock, Send, MapPin, X, Plus } from "lucide-react";

type Order = {
  id: number;
  tableNo: string;
  customer: string;
  foodItem: string;
  createdAt: string;
};

const AVAILABLE_MENU = [
  "Nasi Lemak", "Teh Tarik", "Mee Goreng Mamak", "Ayam Penyet", "Roti Canai",
  "Steak Wagyu", "Boba Tea", "Kopi O Kaw", "Dim Sum", "Sushi Platter", "Burger Banjir", "Fries"
];

// Komponen Pemasa Aktif (Live Timer)
function LiveTimer({ createdAt }: { createdAt: string }) {
  const [elapsed, setElapsed] = useState("");

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const orderTime = new Date(createdAt);
      const diffInSeconds = Math.floor((now.getTime() - orderTime.getTime()) / 1000);
      
      if (diffInSeconds < 60) {
        setElapsed(`${diffInSeconds} saat lepas`);
      } else {
        const mins = Math.floor(diffInSeconds / 60);
        const secs = diffInSeconds % 60;
        setElapsed(`${mins} min ${secs} saat lepas`);
      }
    };

    updateTimer(); // Initial call
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [createdAt]);

  return <span>{elapsed}</span>;
}

export default function Home() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [customer, setCustomer] = useState("");
  const [tableNo, setTableNo] = useState("");
  const [selectedFoods, setSelectedFoods] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchOrders = async () => {
    const response = await fetch("/api/orders");
    const data = await response.json();
    setOrders(data);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const submitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFoods.length === 0) {
      alert("Sila pilih sekurang-kurangnya satu menu!");
      return;
    }
    setLoading(true);

    await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tableNo, customer, foodItem: selectedFoods.join(", ") }),
    });

    setCustomer("");
    setTableNo("");
    setSelectedFoods([]);
    await fetchOrders(); 
    setLoading(false);
  };

  const markAsDone = async (id: number) => {
    await fetch("/api/orders", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await fetchOrders();
  };

  const addFood = (food: string) => {
    setSelectedFoods([...selectedFoods, food]);
  };

  const removeFood = (indexToRemove: number) => {
    setSelectedFoods(selectedFoods.filter((_, index) => index !== indexToRemove));
  };

  return (
    <main className="min-h-screen bg-gray-100 p-6 md:p-16 flex justify-center items-start font-sans text-gray-900">
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-10"
      >
        {/* Bahagian Kiri: Borang Pesanan Kiosk */}
        <div className="lg:col-span-5">
          <Card className="bg-white border-0 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] h-fit overflow-hidden">
            <CardHeader className="bg-gray-50 border-b border-gray-100 pb-8 pt-8">
              <CardTitle className="text-3xl flex items-center gap-3 font-extrabold tracking-tight text-gray-900">
                <ChefHat className="w-8 h-8 text-red-600" />
                Kiosk Pesanan
              </CardTitle>
              <CardDescription className="text-gray-600 text-base font-medium mt-2">
                Pilih menu dari senarai blok di bawah. Pantas dan mudah!
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-8">
              <form onSubmit={submitOrder} className="flex flex-col gap-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <Label htmlFor="tableNo" className="text-gray-900 font-bold text-md">No Meja</Label>
                    <Input 
                      id="tableNo"
                      required
                      value={tableNo}
                      onChange={(e) => setTableNo(e.target.value)}
                      className="bg-gray-100/80 border-transparent hover:border-gray-300 focus:border-gray-900 focus:bg-white text-gray-900 placeholder:text-gray-500 focus-visible:ring-0 h-14 rounded-2xl transition-all font-bold text-lg px-5" 
                      placeholder="Cth: 12" 
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="customer" className="text-gray-900 font-bold text-md">Nama Anda</Label>
                    <Input 
                      id="customer"
                      required
                      value={customer}
                      onChange={(e) => setCustomer(e.target.value)}
                      className="bg-gray-100/80 border-transparent hover:border-gray-300 focus:border-gray-900 focus:bg-white text-gray-900 placeholder:text-gray-500 focus-visible:ring-0 h-14 rounded-2xl transition-all font-medium text-lg px-5" 
                      placeholder="Cth: Papa" 
                    />
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-gray-100">
                  <Label className="text-gray-900 font-bold text-md">Menu Pilihan (Keranjang)</Label>
                  
                  {/* Selected Foods List */}
                  <div className="flex flex-wrap gap-2 min-h-[50px] p-4 bg-gray-50 rounded-2xl border border-gray-200">
                    <AnimatePresence>
                      {selectedFoods.length === 0 && (
                        <motion.span 
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                          className="text-gray-400 font-medium italic text-sm my-auto"
                        >
                          Sila pilih menu dari blok di bawah...
                        </motion.span>
                      )}
                      {selectedFoods.map((food, index) => (
                        <motion.div
                          key={`${food}-${index}`}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          className="flex items-center gap-2 bg-red-100 text-red-800 px-3 py-1.5 rounded-full font-bold text-sm shadow-sm"
                        >
                          {food}
                          <button 
                            type="button" 
                            onClick={() => removeFood(index)}
                            className="bg-red-200 hover:bg-red-300 rounded-full p-0.5 transition-colors"
                          >
                            <X className="w-3.5 h-3.5 text-red-900" />
                          </button>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>

                  {/* Menu Blocks */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                    {AVAILABLE_MENU.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => addFood(item)}
                        className="bg-white border-2 border-gray-100 hover:border-red-300 hover:bg-red-50 text-gray-700 hover:text-red-700 font-bold text-sm py-3 px-2 rounded-xl transition-all flex flex-col items-center justify-center gap-1 active:scale-95 shadow-sm"
                      >
                        <Plus className="w-4 h-4 opacity-50" />
                        <span className="text-center leading-tight">{item}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <Button 
                  type="submit" 
                  disabled={loading || selectedFoods.length === 0}
                  className="w-full h-14 mt-6 bg-[#E60023] hover:bg-[#ad081b] disabled:bg-gray-300 disabled:text-gray-500 text-white font-bold text-lg rounded-full flex items-center gap-2 transition-all shadow-md hover:shadow-lg"
                >
                  {loading ? "Mengepin..." : <><Send className="w-5 h-5" /> Hantar Pesanan</>}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Bahagian Kanan: Senarai Pesanan (Masonry-like feel) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-extrabold flex items-center gap-3 text-gray-900 tracking-tight">
              <Utensils className="text-red-600 w-7 h-7" /> 
              Pesanan Semasa
            </h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AnimatePresence>
              {orders.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  className="col-span-1 sm:col-span-2 flex justify-center items-center h-40 bg-white rounded-3xl border-2 border-dashed border-gray-200"
                >
                  <p className="text-gray-500 font-medium text-lg">Dapur sunyi. Belum ada pesanan dipin.</p>
                </motion.div>
              ) : (
                orders.map((order, i) => (
                  <motion.div 
                    key={order.id}
                    initial={{ opacity: 0, y: 30, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ type: "spring", stiffness: 300, damping: 25, delay: i * 0.05 }}
                    className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between min-h-[160px] relative overflow-hidden"
                  >
                    {/* Badge No Meja */}
                    <div className="absolute top-0 right-0 bg-red-50 text-red-700 font-black text-sm px-4 py-2 rounded-bl-2xl border-l border-b border-red-100 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      Meja {order.tableNo}
                    </div>

                    <div className="pt-2">
                      <h3 className="font-extrabold text-xl text-gray-900 leading-tight mb-3 pr-12">
                        {/* Paparkan makanan bersenarai jika terdapat koma, jika tak tunjuk biasa */}
                        {order.foodItem.includes(",") ? (
                          <ul className="list-disc pl-4 space-y-1">
                            {order.foodItem.split(", ").map((item, idx) => (
                              <li key={idx}>{item}</li>
                            ))}
                          </ul>
                        ) : (
                          order.foodItem
                        )}
                      </h3>
                      <p className="text-gray-600 font-medium text-sm flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
                          {order.customer.charAt(0).toUpperCase()}
                        </span>
                        {order.customer}
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-gray-400">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-xs font-black text-red-500 bg-red-50 px-2.5 py-1 rounded-full animate-pulse">
                          <LiveTimer createdAt={order.createdAt} />
                        </div>
                        <Button 
                          onClick={() => markAsDone(order.id)}
                          size="sm" 
                          className="h-7 px-3 text-xs font-bold rounded-full bg-green-500 hover:bg-green-600 text-white shadow-sm transition-all"
                        >
                          Siap! ✓
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </main>
  );
}
