const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    userID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
      required: true,
    },

    cartItems: [
      {
        cartID: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "CartItem",
          required: true,
        },
      },
    ],

    shippingID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ShippingInfo",
      required: false,
      default: null,
    },

    totalPayment: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    paymentMethod: {
      type: String,
      required: true,
      trim: true,
    },

    orderStatus: {
      type: String,
      enum: [
        "pending",
        "Approved",
        "Cancelled",
        "Processing",
        "Shipped",
        "Delivered",
      ],
      default: "pending",
    },

    returnStatus: {
      type: String,
      enum: [
        "Not Returned",
        "Requested",
        "Approved",
        "Rejected",
        "Returned",
      ],
      default: "Not Returned",
    },
  },
  {
    timestamps: true,
  }
);

const Order = mongoose.model("Order", orderSchema);

module.exports = Order;