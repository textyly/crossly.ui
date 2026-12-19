import { WebSocket } from "ws";

const watcher = new WebSocket("ws://localhost:35729");

watcher.on("open", () => {
    watcher.send("stop");
    watcher.close();
    console.log("The watcher is stopping");
});

watcher.on("error", () => console.log("No watcher is running"));
