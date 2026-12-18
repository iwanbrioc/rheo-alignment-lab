// A Back action belongs to the same screen. Reserve a slot for More whenever
// actions don't fit, then show the rest on subsequent pages.
export function actionPage(ids, requestedPage, hasBack) {
  const capacity = hasBack ? 2 : 3;
  const stride = capacity - 1;
  const last = Math.max(0, Math.ceil((ids.length - capacity) / stride));
  const page = Math.min(Math.max(0, requestedPage), last);
  const more = page < last;
  const visible = ids.slice(page * stride, page * stride + (more ? stride : capacity));
  return { page, visible, more, last };
}
