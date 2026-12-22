const WebSocket = require("ws");
// 文件模块
const fs = require("fs");
const server = new WebSocket.Server({port: 8080});
let clientNumber = 0;
const userMap = new Map();
let voidList = [];
const price = {
    eggy: {
        status: false,
        price: 0,
        season: 0,
        suggestion: "",
    },
    stock: {
        status: false,
        price: 0,
        season: 0,
    }
}
server.on("connection", (ws) => {
    // 确定用户数和userId
    clientNumber++;
    let userId;
    if (!voidList.length) {
        userId = clientNumber;
    } else {
        userId = voidList.shift();
    }
    console.log(`用户${userId}上线，共有${clientNumber}个`);
    userMap.set(userId, ws);
    ws.send(JSON.stringify({
        type: "userId",
        userId: userId,
        price: price
    }));
    // 收到客户端消息
    ws.on("message", (data) => {
        try {
            const message = JSON.parse(data.toString());
            console.log(`用户${userId}发送${data.toString()}`);
            if ((message.type||"") == "post") {
                price.eggy.price = message.eggy.price||price.eggy.price;
                price.eggy.status = message.eggy.status;
                price.eggy.season = message.eggy.season||price.eggy.season;
                price.eggy.suggestion = message.eggy.suggestion||price.eggy.suggestion;
                price.stock.price = message.stock.price||price.stock.price;
                price.stock.status = message.stock.status;
                price.stock.season = message.stock.season||price.stock.season;
                server.clients.forEach((client)=>{
                    client.send(JSON.stringify({
                        type: "price",
                        price: price
                    }));
                });
            }
        } catch (error) {}
    });
    ws.on("close", () => {
        voidList.push(userId);
        clientNumber--;
        console.log(`用户${userId}下线，还剩${clientNumber}个`);
        userMap.delete(userId);
    });
});
console.log("服务器启动");