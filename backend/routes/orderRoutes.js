
const express=require("express");
const router=express.Router();
const db=require("../config/db");
const authMiddleware=require("../middleware/authMiddleware");

// GET: Logged-in user's order history
router.get("/my-orders",authMiddleware,async(req,res)=>{
    try{
        const [rows]=await db.query(
            `SELECT
                o.id AS order_id,
                o.total_amount,
                o.status,
                o.phone,
                o.address,
                o.created_at,
                oi.product_id,
                oi.quantity,
                oi.unit_price,
                p.name AS product_name,
                p.image_url
            FROM orders o
            LEFT JOIN order_items oi ON o.id=oi.order_id
            LEFT JOIN products p ON oi.product_id=p.id
            WHERE o.user_id=?
            ORDER BY o.created_at DESC,o.id DESC`,
            [req.user.userId]
        );

        const orders=[];

        for(const row of rows){
            let order=orders.find(item=>item.id===row.order_id);

            if(!order){
                order={
                    id:row.order_id,
                    total_amount:row.total_amount,
                    status:row.status,
                    phone:row.phone,
                    address:row.address,
                    created_at:row.created_at,
                    items:[]
                };
                orders.push(order);
            }

            if(row.product_id){
                order.items.push({
                    product_id:row.product_id,
                    product_name:row.product_name,
                    image_url:row.image_url,
                    quantity:row.quantity,
                    unit_price:row.unit_price
                });
            }
        }

        res.json(orders);
    }catch(error){
        console.log(error);
        res.status(500).json({message:"Failed to fetch order history"});
    }
});

// POST: Place a new order
router.post("/",authMiddleware,async(req,res)=>{
    const {phone,address,items}=req.body;

    if(!phone||!address||!Array.isArray(items)||items.length===0){
        return res.status(400).json({message:"Please provide phone, address and cart items"});
    }

    if(!/^[0-9]{10}$/.test(String(phone))||!String(address).trim()){
        return res.status(400).json({message:"Please provide a valid phone number and address"});
    }

    const groupedItems={};

    for(const item of items){
        const productId=Number(item.product_id);
        const quantity=Number(item.quantity);

        if(!Number.isInteger(productId)||productId<=0||
           !Number.isInteger(quantity)||quantity<=0){
            return res.status(400).json({message:"Invalid product or quantity"});
        }

        groupedItems[productId]=(groupedItems[productId]||0)+quantity;
    }

    const connection=await db.getConnection();

    try{
        await connection.beginTransaction();

        let totalAmount=0;
        const orderItems=[];

        for(const productId of Object.keys(groupedItems)){
            const quantity=groupedItems[productId];

            const [products]=await connection.query(
                "SELECT id,name,price,stock FROM products WHERE id=? FOR UPDATE",
                [productId]
            );

            if(products.length===0){
                throw new Error("Product not found");
            }

            const product=products[0];

            if(product.stock<quantity){
                throw new Error("Insufficient stock for "+product.name);
            }

            const unitPrice=Number(product.price);
            totalAmount+=unitPrice*quantity;

            orderItems.push({
                productId:product.id,
                quantity,
                unitPrice
            });
        }

        const [orderResult]=await connection.query(
            "INSERT INTO orders (user_id,total_amount,status,phone,address) VALUES (?,?,?,?,?)",
            [req.user.userId,totalAmount,"pending",phone,address]
        );

        const orderId=orderResult.insertId;

        for(const item of orderItems){
            await connection.query(
                "INSERT INTO order_items (order_id,product_id,quantity,unit_price) VALUES (?,?,?,?)",
                [orderId,item.productId,item.quantity,item.unitPrice]
            );

            await connection.query(
                "UPDATE products SET stock=stock-? WHERE id=?",
                [item.quantity,item.productId]
            );
        }

        await connection.commit();

        res.status(201).json({
            message:"Order placed successfully",
            orderId,
            totalAmount,
            status:"pending"
        });

    }catch(error){
        await connection.rollback();
        console.log(error);
        res.status(400).json({
            message:error.message||"Failed to place order"
        });
    }finally{
        connection.release();
    }
});

module.exports=router;
