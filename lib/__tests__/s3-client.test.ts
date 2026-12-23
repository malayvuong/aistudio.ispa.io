import assert from "node:assert/strict";
import { test } from "node:test";
// We don't mock the module, we just import it.
// The real S3Client will be instantiated but we won't make calls.
import { getS3Client, getBucketName } from "../s3-client";

test("getS3Client initializes with correct config from env", async () => {
    process.env.S3_ACCESS_KEY = "key";
    process.env.S3_SECRET_KEY = "secret";
    process.env.S3_ENDPOINT = "https://example.com";
    process.env.S3_REGION = "us-west-1";

    const client = getS3Client();
    assert.ok(client);

    // Inspect config if accessible
    const config = await (client.config as any);
    assert.equal(await config.region(), "us-west-1");
    // Endpoint might be a provider
    const endpoint = await config.endpoint();
    assert.equal(endpoint.hostname, "example.com");

    const creds = await config.credentials();
    assert.equal(creds.accessKeyId, "key");
});

test("getBucketName returns correct value", () => {
    process.env.S3_BUCKET = "my-bucket";
    assert.equal(getBucketName(), "my-bucket");
});
