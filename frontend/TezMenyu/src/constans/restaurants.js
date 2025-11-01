export const RestaurantEdit = [
  {
    type: "text",
    name: "newName",
    placeholder: "restoranning yangi nomi",
    rules: { required: "nom kiritish majburiy" },
  },
  {
    type: "text",
    name: "username",
    placeholder: "username",
    rules: {
      required: "username kiritish majburiy",
      minLength: { value: 5, message: "5 ta belgidan kop bolishi kerak" },
      maxLength: { value: 20, message: "20 ta belgidan oshmasin" },
    },
  },

  {
    type: "text",
    name: "password",
    placeholder: "password",
    rules: {
      required: "password kiritish majburiy",
      minLength: { value: 8, message: "8 ta belgidan kop bolishi kerak" },
      maxLength: { value: 20, message: "20 ta belgidan oshmasin" },
    },
  },
];

export const RestaurantAdd = [
  {
    type: "text",
    name: "name",
    placeholder: "restoranning nomi",
    rules: { required: "nom kiritish majburiy" },
  },
  {
    type: "text",
    name: "username",
    placeholder: "username",
    rules: {
      required: "username kiritish majburiy",
      minLength: { value: 5, message: "5 ta belgidan kop bolishi kerak" },
      maxLength: { value: 20, message: "20 ta belgidan oshmasin" },
    },
  },

  {
    type: "text",
    name: "password",
    placeholder: "password",
    rules: {
      required: "password kiritish majburiy",
      minLength: { value: 8, message: "8 ta belgidan kop bolishi kerak" },
      maxLength: { value: 20, message: "20 ta belgidan oshmasin" },
    },
  },
];
