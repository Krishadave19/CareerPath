// One entry per career page. "fixed" are the filters sent to GET /api/careers.
export const STAGES = [
  { path: "/after-10th", key: "after10", fixed: { level: "after_10th" } },
  { path: "/after-12th", key: "after12", fixed: { level: "after_12th" } },
  { path: "/science", key: "science", fixed: { level: "after_12th", stream: "science" } },
  { path: "/commerce", key: "commerce", fixed: { level: "after_12th", stream: "commerce" } },
  { path: "/arts", key: "arts", fixed: { level: "after_12th", stream: "arts" } },
  { path: "/diploma", key: "diploma", fixed: { category: "diploma-polytechnic" } },
  { path: "/iti", key: "iti", fixed: { category: "iti-vocational" } },
  { path: "/defence", key: "defence", fixed: { category: "defence" } },
  { path: "/aviation", key: "aviation", fixed: { category: "aviation" } },
  { path: "/merchant-navy", key: "merchantNavy", fixed: { category: "merchant-navy" } },
];
