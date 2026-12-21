const getErrorMessage = (error) => {
  if (!error.response) {
    return "Cannot reach the server. Please check your connection.";
  }
  const data = error.response.data;
  if (data?.errors?.length) {
    return data.errors.map((e) => e.message).join(", ");
  }
  return data?.message || "Something went wrong. Please try again.";
};

export default getErrorMessage;