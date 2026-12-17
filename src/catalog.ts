export type Listing = {
  id: number;
  title: string;
  price: number;
  photo: number | { uri: string };
  detail: string;
  owner: string;
  miles: number;
  wants: string;
  service?: boolean;
};
const photos = [
  require("../assets/0.jpg"),
  require("../assets/1.jpg"),
  require("../assets/2.jpg"),
  require("../assets/3.jpg"),
  require("../assets/4.jpg"),
  require("../assets/5.jpg"),
  require("../assets/6.jpg"),
  require("../assets/7.jpg"),
  require("../assets/8.jpg"),
  require("../assets/9.jpg"),
  require("../assets/10.jpg"),
];
export const avatar = photos[10];
function item(
  id: number,
  title: string,
  price: number,
  owner: string,
  miles: number,
  wants: string,
  detail = "Like new",
  service = false,
): Listing {
  return {
    id,
    title,
    price,
    owner,
    miles,
    wants,
    detail,
    service,
    photo: photos[id],
  };
}
export const market = [
  item(0, "DJI Mavic drone", 500, "Alex M.", 4, "Gaming gear"),
  item(
    4,
    "Photo session",
    150,
    "Maya R.",
    3,
    "Guitar lessons",
    "1 hour • 12 edited photos",
    true,
  ),
  item(6, "City bike", 275, "Leo D.", 7, "Electronics", "Good"),
  item(5, "Wireless headphones", 180, "Emma S.", 2, "Sneakers"),
  item(1, "DJI Phantom drone", 320, "Ryan K.", 11, "Camera gear", "Good"),
  item(3, "Nike Air Max", 120, "Jess P.", 5, "Headphones", "Size 10"),
  item(2, "Classic watch", 95, "Alex M.", 4, "Open to offers", "Good"),
  item(
    7,
    "Guitar lessons",
    60,
    "Leo D.",
    7,
    "Photography",
    "45 minutes • Beginner",
    true,
  ),
];
export const inventory = [
  item(9, "Xbox Series X", 350, "You", 0, "Drone"),
  item(8, "Xbox controller", 50, "You", 0, "Open to offers"),
];
export function search(query: string, radius: number, type: string) {
  const words = query.toLowerCase().trim().split(/\s+/);
  return market.filter(
    (x) =>
      x.miles <= radius &&
      (type === "All" || (type === "Services") === !!x.service) &&
      words.every((w) =>
        [x.title, x.owner, x.wants, x.detail]
          .join(" ")
          .toLowerCase()
          .includes(w),
      ),
  );
}
