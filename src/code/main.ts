import { Startup } from "./startup.js";

try {
    const startup = new Startup();
    await startup.run();
} catch (error) {
    console.error("crossly: the editor could not be started", error);
}
