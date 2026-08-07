import Address from "../models/Address.js";

//Save Address
export const saveAddress = async (req, res) => {
    try{
        const addressData = { ...req.body, userId: req.user.id };
        const address = await Address.create(addressData);
        res.json({ message: "Address saved successfully", address });
    } catch (error) {
        res.status(500).json({ message: "Error saving address", error });
    }
};

//Get Addresses by User ID
export const getAddresses = async (req, res) => {
    try{
        const addresses = await Address.find({ userId: req.user.id });

        // Normalize legacy typo field 'adressLine' to 'addressLine' so frontend displays consistently
        const normalized = addresses.map((addr) => {
            const obj = addr.toObject();
            if (obj.adressLine && !obj.addressLine) obj.addressLine = obj.adressLine;
            return obj;
        });

        res.json(normalized);
    } catch (error) {
        res.status(500).json({ message: "Error fetching addresses", error });
    }
};

//Update Address
export const updateAddress = async (req, res) => {
    try {
        const address = await Address.findById(req.params.id);
        if (!address) {
            return res.status(404).json({ message: "Address not found" });
        }
        if (address.userId.toString() !== req.user.id) {
            return res.status(403).json({ message: "Access denied" });
        }
        const updated = await Address.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );
        res.json({
            message: 'Address updated successfully',
            updated,
        });
    } catch (error) {
        res.status(500).json({ message: "Error updating address", error });
    }
};

//Delete Address
export const deleteAddress = async (req, res) => {
    try {
        const address = await Address.findById(req.params.id);
        if (!address) {
            return res.status(404).json({ message: "Address not found" });
        }
        if (address.userId.toString() !== req.user.id) {
            return res.status(403).json({ message: "Access denied" });
        }
        await Address.findByIdAndDelete(req.params.id);
        res.json({ message: "Address deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting address", error });
    }
};