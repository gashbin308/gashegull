(function () {
  function makeProducts(prefix, type, rows) {
    return rows.map(function (row, index) {
      return {
        id: prefix + "-" + String(index + 1).padStart(2, "0"),
        image: row[0],
        price: row[1],
        type: type,
        tag: row[2],
      };
    });
  }

  const shop = makeProducts("shop", "natural", [
    ["f1.webp", 30000, "mixed"],
    ["f2.jpeg", 30000, "mixed"],
    ["f3.webp", 25000, "roses"],
    ["f4.jpg", 45000, "roses"],
    ["f5.jpg", 40000, "mixed"],
    ["nn1.webp", 25000, "lilies"],
    ["f7.jpg", 30000, "mixed"],
    ["f8.webp", 30000, "roses"],
    ["f9.jpg", 20000, "roses"],
    ["nn2.jpg", 27000, "mixed"],
    ["f10.jpg", 35000, "mixed"],
    ["f11.jpg", 30000, "roses"],
    ["nn5.jpg", 45000, "other"],
    ["nn4.webp", 35000, "roses"],
    ["flower_yellow2.jpg", 45000, "roses"],
    ["nn6.jpg", 20000, "roses"],
    ["flower_yellow.avif", 27000, "lilies"],
    ["nn7.jpg", 25000, "mixed"],
    ["nn8.jpg", 20000, "mixed"],
    ["nn9.jpg", 45000, "roses"],
    ["nn10.jpg", 30000, "mixed"],
    ["flower_yellow2.jpg", 45000, "roses"],
    ["nn11.jpg", 35000, "mixed"],
    ["flower_yellow2.jpg", 45000, "roses"],
    ["nn12.jpg", 35000, "mixed"],
  ]);

  const natural = makeProducts("natural", "natural", [
    ["nn11.jpg", 35000, "mixed"],
    ["mmm.jpg", 19000, "mixed"],
    ["nn8.jpg", 25000, "mixed"],
    ["nn10.jpg", 30000, "mixed"],
    ["m3.jpg", 35000, "roses"],
    ["m2.jpg", 27000, "mixed"],
    ["m1.jpg", 20000, "mixed"],
    ["mf.jpg", 45000, "roses"],
    ["mg.jpg", 50000, "mixed"],
    ["kk.jpg", 27000, "mixed"],
    ["f5.jpg", 35000, "roses"],
    ["jj.jpg", 50000, "mixed"],
    ["ll.jpg", 45000, "other"],
    ["tt.jpg", 20000, "mixed"],
    ["dd.jpg", 40000, "mixed"],
    ["nn9.jpg", 35000, "roses"],
  ]);

  const artificial = makeProducts("artificial", "artificial", [
    ["v2.jpg", 13000, "other"],
    ["flower_yellow2.jpg", 17000, "other"],
    ["flower_yellow2.jpg", 20000, "other"],
    ["nn6.jpg", 45000, "roses"],
    ["f8.webp", 30000, "mixed"],
    ["f9.jpg", 20000, "other"],
    ["f3.webp", 25000, "roses"],
    ["f4.jpg", 45000, "roses"],
    ["f5.jpg", 40000, "mixed"],
    ["flower_yellow.avif", 27000, "lilies"],
    ["f10.jpg", 35000, "mixed"],
    ["f11.jpg", 30000, "roses"],
    ["nn21.jpg", 45000, "mixed"],
    ["nn20.webp", 35000, "mixed"],
    ["flower_yellow2.jpg", 45000, "other"],
    ["nn12.jpg", 35000, "mixed"],
    ["flower_yellow.avif", 27000, "lilies"],
    ["nn7.jpg", 25000, "mixed"],
    ["nn8.jpg", 20000, "mixed"],
  ]);

  const latest = [
    ["nn1.webp", 25000, "lilies"],
    ["flower_yellow.avif", 27000, "roses"],
    ["nn2.jpg", 25000, "mixed"],
    ["nn4.webp", 20000, "roses"],
    ["flower1.jpg", 45000, "roses"],
    ["nn5.jpg", 30000, "other"],
    ["flower_yellow2.jpg", 45000, "roses"],
    ["nn6.jpg", 20000, "roses"],
  ].map(function (row, index) {
    return {
      id: "latest-" + String(index + 1).padStart(2, "0"),
      image: row[0],
      price: row[1],
      type: "natural",
      tag: row[2],
    };
  });

  window.FlowerShopCatalog = {
    shop: shop,
    natural: natural,
    artificial: artificial,
    latest: latest,
  };
})();
