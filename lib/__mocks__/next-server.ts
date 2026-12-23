export class NextRequest {
    cookies: any;
    headers: Map<string, string>;
    method: string;
    url: string;
    body: any;

    constructor(input?: any, init?: any) {
        this.url = typeof input === "string" ? input : input?.url || "http://localhost";
        this.method = init?.method || "GET";
        this.headers = new Map(Object.entries(init?.headers || {}));
        // headers.get needs to be case insensitive usually, but for mocks simple map is okay if we are careful
        // let's wrap it to match Map interface
        this.cookies = {
            get: (name: string) => init?.cookies?.[name] ? { value: init.cookies[name] } : undefined
        };
        this.body = init?.body;
    }

    clone() {
        return this;
    }

    async text() {
        return typeof this.body === "string" ? this.body : JSON.stringify(this.body || {});
    }

    async json() {
        return typeof this.body === "string" ? JSON.parse(this.body) : this.body;
    }
}

export class NextResponse {
    cookies: any;
    status: number;
    headers: Map<string, string>;
    body: any;

    static json(body: any, init?: any) {
        const res = new NextResponse();
        res.body = body;
        res.status = init?.status || 200;
        return res;
    }

    constructor() {
        this.cookies = {
            set: () => { },
            get: () => { },
            delete: () => { }
        };
        this.headers = new Map();
        this.status = 200;
    }

    async json() {
        return this.body;
    }
}
