// Naya item hamesha list ke end me jaye, isliye max order + 1
const getNextOrder = async (Model, filter) => {
  const last = await Model.findOne(filter).sort({ order: -1 }).select("order");
  return last ? last.order + 1 : 1;
};

export default getNextOrder;