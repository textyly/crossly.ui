import * as esbuild from "esbuild";

const minify = process.argv.includes("--minify");

await esbuild.build({
    entryPoints: ["./src/code/main.ts"],
    outfile: "./dist/code/main.js",
    bundle: true,
    format: "esm",
    target: "es2020",
    sourcemap: true,
    minify,
    logLevel: "info",
});
