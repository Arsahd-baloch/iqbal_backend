exports.validateDonation = (data) => {
  if (!data.donation_type) throw new Error("Donation type required");

  if (data.donation_type === "MONEY" && !data.amount) {
    throw new Error("Amount required");
  }

  if (data.donation_type === "ITEMS" && !data.quantity) {
    throw new Error("Quantity required");
  }
};