import unsplashConfig from "../../config/unsplash.js";

const MAX_IMAGES = 5;
const APP_NAME = "travelplatform";

const addAttributionParams = (url) => {
    const attributionUrl = new URL(url);
    attributionUrl.searchParams.set("utm_source", APP_NAME);
    attributionUrl.searchParams.set("utm_medium", "referral");
    return attributionUrl.toString();
};

export const trackDestinationImageDownloads = async (downloadLocations = []) => {
    const validLocations = downloadLocations.filter((location) => {
        try {
            const url = new URL(location);

            return (
                url.protocol === "https:" &&
                url.hostname === "api.unsplash.com" &&
                /^\/photos\/[^/]+\/download\/?$/.test(url.pathname)
            );
        } catch {
            return false;
        }
    });

    await Promise.all(
        validLocations.map(async (location) => {
            try {
                const response = await fetch(location, {
                    method: "GET",
                    headers: {
                        Authorization: `Client-ID ${unsplashConfig.accessKey}`,
                        "Accept-Version": "v1"
                    },
                    signal: AbortSignal.timeout(10000)
                });

                if (!response.ok) {
                    console.error(
                        "Unsplash download tracking failed:",
                        response.status
                    );
                }
            } catch (error) {
                console.error(
                    "Unsplash download tracking error:",
                    error.message
                );
            }
        })
    );
};

const fetchDestinationImages = async (destinationData) => {
    try {
        const searchTerms = [
            destinationData.city,
            destinationData.name,
            destinationData.state,
            destinationData.country
        ].filter(Boolean);

        const query = [...new Set(searchTerms)].join(" ");

        const searchUrl = new URL(
            "/search/photos",
            unsplashConfig.baseURL
        );

        searchUrl.searchParams.set("query", query);
        searchUrl.searchParams.set("per_page", String(MAX_IMAGES));
        searchUrl.searchParams.set("page", "1");
        searchUrl.searchParams.set("orientation", "landscape");
        searchUrl.searchParams.set("content_filter", "high");
        searchUrl.searchParams.set("order_by", "relevant");

        const response = await fetch(searchUrl, {
            method: "GET",
            headers: {
                Authorization: `Client-ID ${unsplashConfig.accessKey}`,
                "Accept-Version": "v1"
            },
            signal: AbortSignal.timeout(15000)
        });

        if (!response.ok) {
            console.error(
                "Unsplash image search failed:",
                response.status
            );

            return {
                images: [],
                downloadLocations: []
            };
        }

        const data = await response.json();

        const selectedPhotos = (data.results || [])
            .filter((photo) =>
                photo.urls?.regular &&
                photo.user?.name &&
                photo.user?.links?.html &&
                photo.links?.html &&
                photo.links?.download_location
            )
            .slice(0, MAX_IMAGES);

        const images = selectedPhotos.map((photo, index) => ({
            url: photo.urls.regular,
            publicId: "",
            isCover: index === 0,
            source: "unsplash",
            photographerName: photo.user.name,
            photographerUrl: addAttributionParams(
                photo.user.links.html
            ),
            sourceUrl: addAttributionParams(photo.links.html)
        }));

        const downloadLocations = selectedPhotos.map(
            (photo) => photo.links.download_location
        );

        return {
            images,
            downloadLocations
        };
    } catch (error) {
        console.error(
            "Destination image fetching failed:",
            error.message
        );

        return {
            images: [],
            downloadLocations: []
        };
    }
};

export default fetchDestinationImages;
