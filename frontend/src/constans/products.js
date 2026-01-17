import demoImg from "../assets/images/hero-food.jpg";

export const products = [
  { id: 1, title: "Burger", image: demoImg, category: "KFC" },
  { id: 2, title: "Tovuq qanoti", image: demoImg, category: "KFC" },
  { id: 3, title: "Pizza Margarita", image: demoImg, category: "Pizza" },
  { id: 4, title: "Cola", image: demoImg, category: "Ichimliklar" },
];

export const arr = [
  {
    type: "file",
    name: "image",
    placeholder: "Taom rasmi (ixtiyoriy)",
    rules: {},
  },
  {
    type: "text",
    name: "name",
    placeholder: "Taom nomi",
    rules: { required: "Taom nomi majburiy" },
  },
  {
    type: "text",
    name: "description",
    placeholder: "Taom haqida ma'lumot",
    rules: {
      required: "Ma'lumot yozish majburiy",
      maxLength: { value: 40, message: "40 ta belgidan oshmasin" },
    },
  },
  {
    type: "number",
    name: "rating",
    placeholder: "Reyting",
    step: "0.1",
    rules: {
      required: "Reyting majburiy",
      min: { value: 1, message: "Kamida 1 bo‘lishi kerak" },
      max: { value: 5, message: "Ko‘pi bilan 5 bo‘lishi kerak" },
    },
  },
  {
    type: "text",
    name: "time",
    placeholder: "Tayyorlanish vaqti",
    rules: {
      required: "Vaqt majburiy",
    },
  },
  {
    type: "text",
    name: "price",
    placeholder: "Narxi",
    rules: {
      required: "Narx majburiy",
    },
  },
];
