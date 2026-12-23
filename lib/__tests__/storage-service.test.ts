import assert from "node:assert/strict";
import { test } from "node:test";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { uploadImageFromUrl, uploadBase64Image } from "../storage-service";

test("uploadImageFromUrl uses injected deps", async () => {
    const mockSend = async (cmd: PutObjectCommand) => {
        // Validation
        assert.equal(cmd.input.Bucket, "test-bucket");
        assert.ok(cmd.input.Key!.startsWith("test/"));
        return {};
    };

    const mockS3 = { send: mockSend } as any;

    const mockFetch = async () => ({
        ok: true,
        arrayBuffer: async () => Buffer.from("fake"),
        status: 200
    });

    process.env.S3_BUCKET = "test-bucket";
    process.env.S3_ENDPOINT = "https://s3.com";

    const url = await uploadImageFromUrl("http://img.com", "test", {
        s3Client: mockS3,
        fetch: mockFetch as any
    });

    assert.ok(url.includes("test-bucket"));
});

test("uploadBase64Image uses injected deps", async () => {
    const mockSend = async (cmd: PutObjectCommand) => {
        assert.equal(cmd.input.ContentType, "image/png");
        return {};
    };
    const mockS3 = { send: mockSend } as any;

    const base64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
    await uploadBase64Image(base64, "folder", { s3Client: mockS3 });
});
