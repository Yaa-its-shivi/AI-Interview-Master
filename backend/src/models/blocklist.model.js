const mongoose = require("mongoose")

const blocklistTokenSchema = new mongoose.Schema({
    tokenHash: {
        type: String,
        required: [true, "Token hash is required"],
        unique: true,
    },
    // MongoDB's TTL monitor deletes the entry once the JWT would have expired anyway.
    expiresAt: {
        type: Date,
        required: true,
        index: { expires: 0 },
    },
}, { timestamps: true })

const blocklistTokenModel = mongoose.model("BlocklistToken", blocklistTokenSchema)

module.exports = blocklistTokenModel
