// The caller verifies the signed event and the canonical captured payment.
// Only a fresh read of a linked Stripe review can clear a manual review.
const ids = {
  review:/^prv?_[a-zA-Z0-9]{1,200}$/,
  payment_intent:/^pi_[a-zA-Z0-9]{1,200}$/,
  charge:/^ch_[a-zA-Z0-9]{1,200}$/
};
const closedReasons = new Set(['approved','refunded','refunded_as_fraud','disputed',
  'redacted','canceled','payment_never_settled','acknowledged']);

function check(ok) {
  if (!ok) throw new Error('Unverified payment review');
}

function reference(value,kind,live) {
  if (value==null) return null;
  if (typeof value==='object') {
    check(value.object===kind && value.livemode===live);
    value=value.id;
  }
  check(typeof value==='string' && ids[kind].test(value));
  return value;
}

function links(review,live) {
  check(review?.object==='review');
  const reviewId=reference(review,'review',live);
  const paymentId=reference(review.payment_intent,'payment_intent',live);
  const chargeId=reference(review.charge,'charge',live);
  check(paymentId || chargeId);
  return {reviewId,paymentId,chargeId};
}

export function reviewHint(event,live=true) {
  if (event.type!=='review.opened' && event.type!=='review.closed') return null;
  check(event.livemode===live);
  return links(event.data?.object,live);
}

export async function assessRisk(stripe,pi,charge,priorReviewId=null,live=true) {
  check(priorReviewId===null || typeof priorReviewId==='string');
  const refs=[pi.review,charge.review,priorReviewId].map(r=>reference(r,'review',live));
  const reviewId=refs.find(Boolean) ?? null;
  check(refs.every(id=>id===null || id===reviewId));
  let approved=false;
  if (reviewId) {
    const review=await stripe.reviews.retrieve(reviewId);
    const link=links(review,live);
    check(link.reviewId===reviewId && (!link.paymentId || link.paymentId===pi.id) &&
      (!link.chargeId || link.chargeId===charge.id));
    check(review.open===true ? review.closed_reason===null :
      review.open===false && closedReasons.has(review.closed_reason));
    if (review.reason!==undefined) check(review.open ?
      ['manual','rule'].includes(review.reason) : review.reason===review.closed_reason);
    approved=review.closed_reason==='approved';
  }

  const {type,risk_level:level}=charge.outcome ?? {};
  if (type!=null && type!=='authorized' && type!=='manual_review')
    return {flag:'blocked',hold:true,reviewId};
  if (level==='highest') return {flag:'highest',hold:true,reviewId};
  if ((reviewId || type==='manual_review') && !approved) return {flag:'review',hold:true,reviewId};
  const flag=level==='elevated' ? 'elevated' : level==='normal' ? null : 'unassessed';
  return {flag,hold:false,reviewId};
}
