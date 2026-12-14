const { createApp } = Vue;

// my render server
const BASE_URL = "https://backend-m00979575.onrender.com";

const myClub = createApp({
    data() {
        return {
            sitename: "Jawad's After School Club",
            baseUrl: BASE_URL,
            products: [],
            cart: [],
            showProduct: true,
            sortBy: "title",
            sortOrder: "asc",
            searchQuery: "",
            orderDetails: {
                firstName: "",
                lastName: "",
                phone: ""
            }
        };
    },

    // load lessons on start
    created() {
        this.fetchData();
    },

    computed: {
        cartItemCount() {
            return this.cart.length;
        },

        fullName() {
            return this.orderDetails.firstName + " " + this.orderDetails.lastName;
        },

        // sorted copy of lessons
        sortedProducts() {
            const sortBy = this.sortBy;
            const sortOrder = this.sortOrder;

            function compare(a, b) {
                let result = 0;
                if (a[sortBy] > b[sortBy]) result = 1;
                if (a[sortBy] < b[sortBy]) result = -1;
                // flip it for descending
                if (sortOrder === "desc") result = -result;
                return result;
            }

            return this.products.slice(0).sort(compare);
        },

        // letters only
        nameValid() {
            const nameRegex = /^[A-Za-z]+$/;
            return nameRegex.test(this.orderDetails.firstName) &&
                nameRegex.test(this.orderDetails.lastName);
        },

        // 10 or 11 numbers
        phoneValid() {
            const phoneRegex = /^[0-9]{10,11}$/;
            return phoneRegex.test(this.orderDetails.phone);
        },

        canSubmitOrder() {
            return this.cart.length > 0 && this.nameValid && this.phoneValid;
        }
    },

    methods: {
        // GET all lessons
        async fetchData() {
            const response = await fetch(BASE_URL + "/lessons");
            this.products = await response.json();
        },

        // search on server
        async searchLessons() {
            const term = this.searchQuery.trim();
            if (term === "") {
                await this.fetchData();
                return;
            }
            const response = await fetch(BASE_URL + "/search/" + term);
            this.products = await response.json();
        },

        // POST the order
        async postOrder() {
            const order = {
                name: this.fullName,
                phone: this.orderDetails.phone,
                lessonID: this.cart,
                spaces: this.cart.length
            };
            await fetch(BASE_URL + "/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(order)
            });
        },

        // PUT new spaces
        async updateLesson(lesson) {
            const updateBody = { availableInventory: lesson.availableInventory };
            await fetch(BASE_URL + "/lessons/" + lesson._id, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updateBody)
            });
        },

        async submitCheckout() {
            await this.postOrder();

            // update lessons in cart
            for (let i = 0; i < this.products.length; i++) {
                if (this.cartCount(this.products[i].id) > 0) {
                    await this.updateLesson(this.products[i]);
                }
            }

            await this.fetchData();
            alert("Order submitted successfully!");

            // reset everything
            this.cart = [];
            this.orderDetails = { firstName: "", lastName: "", phone: "" };
            this.showProduct = true;
        },

        canAddToCart(product) {
            return product.availableInventory > 0;
        },

        addToCart(product) {
            if (this.canAddToCart(product)) {
                this.cart.push(product.id);
                product.availableInventory--;
            }
        },

        // take one out of cart
        removeFromCart(product) {
            const index = this.cart.indexOf(product.id);
            if (index !== -1) {
                this.cart.splice(index, 1);
                product.availableInventory++;
            }
        },

        // how many of this lesson in cart
        cartCount(id) {
            let count = 0;
            for (let i = 0; i < this.cart.length; i++) {
                if (this.cart[i] === id) {
                    count++;
                }
            }
            return count;
        },

        // switch lessons / cart page
        showCheckout() {
            this.showProduct = !this.showProduct;
        }
    }
});

myClub.mount("#app");
