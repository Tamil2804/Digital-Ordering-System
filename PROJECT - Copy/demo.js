import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";

const menuCategories = [
  { name: "Indian Food", items: ["Biryani", "Paneer Butter Masala", "Dosa"] },
  { name: "Chinese Food", items: ["Noodles", "Manchurian", "Spring Rolls"] },
  { name: "Juices", items: ["Mango Juice", "Orange Juice", "Lemonade"] },
];

export default function RestaurantMenu() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [cart, setCart] = useState([]);

  const addToCart = (item) => setCart([...cart, item]);
  const removeFromCart = (item) => setCart(cart.filter((i) => i !== item));
  
  return (
    <div className="flex flex-col items-center p-4 text-center">
      {step === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h1 className="text-2xl font-bold mb-4">Welcome to Our Restaurant</h1>
          <Button onClick={() => setStep(1)}>Start Ordering</Button>
        </motion.div>
      )}

      {step === 1 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h2 className="text-xl font-bold mb-2">Enter Your Details</h2>
          <Input
            placeholder="Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mb-2"
          />
          <Input
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mb-2"
          />
          <Button onClick={() => setStep(2)}>Continue</Button>
        </motion.div>
      )}

      {step === 2 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h2 className="text-xl font-bold mb-2">Choose a Category</h2>
          <div className="grid grid-cols-2 gap-4">
            {menuCategories.map((category, index) => (
              <Card
                key={index}
                className="p-4 cursor-pointer"
                onClick={() => setSelectedCategory(category)}
              >
                <CardContent>{category.name}</CardContent>
              </Card>
            ))}
          </div>
        </motion.div>
      )}

      {selectedCategory && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h2 className="text-xl font-bold mb-2">{selectedCategory.name}</h2>
          <div className="grid grid-cols-2 gap-4">
            {selectedCategory.items.map((item, index) => (
              <Card key={index} className="p-4 cursor-pointer" onClick={() => addToCart(item)}>
                <CardContent>{item}</CardContent>
              </Card>
            ))}
          </div>
          <Button onClick={() => setStep(3)}>Go to Cart</Button>
        </motion.div>
      )}

      {step === 3 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h2 className="text-xl font-bold mb-2">Your Cart</h2>
          {cart.length === 0 ? (
            <p>No items added.</p>
          ) : (
            <ul>
              {cart.map((item, index) => (
                <li key={index} className="flex justify-between">
                  {item}
                  <Button variant="destructive" onClick={() => removeFromCart(item)}>
                    Remove
                  </Button>
                </li>
              ))}
            </ul>
          )}
          <Button className="mt-4" onClick={() => alert("Order Placed!")}>Place Order</Button>
        </motion.div>
      )}
    </div>
  );
}
