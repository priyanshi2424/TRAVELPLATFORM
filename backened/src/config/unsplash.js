
const UNSPLASH_ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY;

if (!UNSPLASH_ACCESS_KEY) {
    throw new Error(
        "UNSPLASH_ACCESS_KEY is missing from environment variables."
    );
}

const unsplashConfig = {
    baseURL: "https://api.unsplash.com",
    accessKey: UNSPLASH_ACCESS_KEY
};

export default unsplashConfig;
