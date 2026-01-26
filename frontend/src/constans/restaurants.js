export const RestaurantEdit = [
  {
    type: "text",
    name: "newName",
    label: "Restoran nomi",
    placeholder: "restoranning yangi nomi",
    rules: { required: "nom kiritish majburiy" },
  },
  {
    type: "text",
    name: "username",
    label: "Admin Usernami",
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
    label: "Parol",
    placeholder: "password",
    rules: {
      required: "password kiritish majburiy",
      minLength: { value: 8, message: "8 ta belgidan kop bolishi kerak" },
      maxLength: { value: 20, message: "20 ta belgidan oshmasin" },
    },
  },
  {
    type: "file",
    name: "logo",
    label: "Restoran Logotipi (dumaloq)",
    placeholder: "restoran logotipi (ixtiyoriy)",
    rules: {},
  },
  {
    type: "file",
    name: "header_image",
    label: "Restoran Fon Rasmi (shapkada)",
    placeholder: "restoran fon rasmi (ixtiyoriy)",
    rules: {},
  },
  {
    type: "number",
    name: "tables_count",
    label: "Stollar soni (QR kod uchun)",
    placeholder: "masalan: 10",
    rules: {},
  },
];

export const RestaurantAdd = [
  {
    type: "text",
    name: "name",
    label: "Restoran nomi",
    placeholder: "restoranning nomi",
    rules: { required: "nom kiritish majburiy" },
  },
  {
    type: "file",
    name: "logo",
    label: "Restoran Logotipi (dumaloq)",
    placeholder: "restoran logotipi (ixtiyoriy)",
    rules: {},
  },
  {
    type: "file",
    name: "header_image",
    label: "Restoran Fon Rasmi (shapkada)",
    placeholder: "restoran fon rasmi (ixtiyoriy)",
    rules: {},
  },
  {
    type: "text",
    name: "username",
    label: "Admin Usernami",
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
    label: "Parol",
    placeholder: "password",
    rules: {
      required: "password kiritish majburiy",
      minLength: { value: 8, message: "8 ta belgidan kop bolishi kerak" },
      maxLength: { value: 20, message: "20 ta belgidan oshmasin" },
    },
  },
  {
    type: "number",
    name: "tables_count",
    label: "Stollar soni (QR kod uchun)",
    placeholder: "masalan: 10",
    rules: {},
  },
];
