// Import required modules
const crypto = require("crypto");
const readline = require("readline");

// Create readline interface
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

// Function to derive a 64-bit DES key from user input (DES uses 8 bytes)
function deriveDESKey(secretKey) {
    // Create a 8-byte key (64 bits) from the secretKey
    let key = crypto.createHash("md5").update(secretKey).digest(); // 16 bytes
    return key.slice(0, 8); // Take first 8 bytes
}

// DES Encryption Function
function encryptDES(plaintext, secretKey) {
    const key = deriveDESKey(secretKey);
    const iv = crypto.randomBytes(8); // DES uses 8-byte IV

    const cipher = crypto.createCipheriv("des-cbc", key, iv);

    let encrypted = cipher.update(plaintext, "utf8", "hex");
    encrypted += cipher.final("hex");

    return {
        iv: iv.toString("hex"),
        ciphertext: encrypted
    };
}

// DES Decryption Function
function decryptDES(ciphertext, secretKey, ivHex) {
    const key = deriveDESKey(secretKey);
    const iv = Buffer.from(ivHex, "hex");

    const decipher = crypto.createDecipheriv("des-cbc", key, iv);

    let decrypted = decipher.update(ciphertext, "hex", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
}

// Ask user whether to encrypt or decrypt
rl.question("Do you want to encrypt or decrypt using DES? (e/d): ", (choice) => {
    if (choice.toLowerCase() === 'e') {
        rl.question("Enter plaintext message: ", (plaintext) => {
            rl.question("Enter secret key: ", (secretKey) => {

                const encryptedData = encryptDES(plaintext, secretKey);

                console.log("\n--- Encryption Output ---");
                console.log("Ciphertext:", encryptedData.ciphertext);
                console.log("IV:", encryptedData.iv);

                rl.close();
            });
        });
    } else if (choice.toLowerCase() === 'd') {
        rl.question("Enter ciphertext: ", (ciphertext) => {
            rl.question("Enter IV: ", (iv) => {
                rl.question("Enter secret key: ", (secretKey) => {

                    try {
                        const decryptedText = decryptDES(ciphertext, secretKey, iv);
                        console.log("\n--- Decryption Output ---");
                        console.log("Original Text:", decryptedText);
                    } catch (err) {
                        console.error("Decryption failed. Check your inputs.", err.message);
                    }

                    rl.close();
                });
            });
        });
    } else {
        console.log("Invalid choice. Please run the program again and type 'e' or 'd'.");
        rl.close();
    }
});
