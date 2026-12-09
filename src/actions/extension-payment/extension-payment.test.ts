import { describe, it, expect, vi, beforeEach } from "vitest";
import { extensionPayment } from "./action";
import { redeemPayment } from "../redeem-payment/action";
import { mockExtensionPayment } from "./mock";
import { mockRedeemPayment } from "../redeem-payment/mock";

vi.mock("../../client", () => ({
    commandFrameClient: {
        call: vi.fn()
    }
}));

import { commandFrameClient } from "../../client";

const mockCall = vi.mocked(commandFrameClient.call);

describe("extensionPayment", () => {
    beforeEach(() => {
        mockCall.mockClear();
        mockCall.mockResolvedValue({
            success: true,
            amount: 10,
            paymentType: "wallet",
            order: null,
            timestamp: "2020-01-01T00:00:00.000Z"
        });
    });

    it("calls commandFrameClient with wire action extensionPayment and params", async () => {
        await extensionPayment({ paymentType: "wallet", amount: 5, processor: "points" });

        expect(mockCall).toHaveBeenCalledTimes(1);
        expect(mockCall).toHaveBeenCalledWith("extensionPayment", {
            paymentType: "wallet",
            amount: 5,
            processor: "points"
        });
    });
});

describe("redeemPayment", () => {
    beforeEach(() => {
        mockCall.mockClear();
        mockCall.mockResolvedValue({
            success: true,
            amount: 25,
            paymentType: "redeem",
            order: null,
            timestamp: "2020-01-01T00:00:00.000Z"
        });
    });

    it("delegates to extensionPayment with paymentType redeem", async () => {
        await redeemPayment({ amount: 25, processor: "giftCard", label: "Card ****" });

        expect(mockCall).toHaveBeenCalledTimes(1);
        expect(mockCall).toHaveBeenCalledWith("extensionPayment", {
            paymentType: "redeem",
            amount: 25,
            processor: "giftCard",
            label: "Card ****"
        });
    });

    it("typechecks reject calls missing required fields", () => {
        // @ts-expect-error — amount is required
        const _bad1: ReturnType<typeof redeemPayment> = redeemPayment({});
        // @ts-expect-error — params is required
        const _bad2: ReturnType<typeof redeemPayment> = redeemPayment();
        void _bad1;
        void _bad2;
    });

    it("forwards a tip to the host", async () => {
        await redeemPayment({ amount: 8000, tip: { amount: 1500, tipTo: "user_server" } });

        expect(mockCall).toHaveBeenCalledWith("extensionPayment", {
            paymentType: "redeem",
            amount: 8000,
            tip: { amount: 1500, tipTo: "user_server" }
        });
    });
});

describe("extensionPayment mock", () => {
    it("returns the tip beside the amount", async () => {
        const response = await mockRedeemPayment({ amount: 8000, tip: { amount: 1500 } });

        expect(response).toMatchObject({ success: true, amount: 8000, tip: 1500, paymentType: "redeem" });
    });

    it("reports no tip as 0", async () => {
        const response = await mockExtensionPayment({ paymentType: "integration", amount: 4250 });

        expect(response.tip).toBe(0);
    });

    it("a tip of 0 is \"no tip\" and reports 0 (FC-2047)", async () => {
        const response = await mockExtensionPayment({ paymentType: "integration", amount: 4250, tip: { amount: 0 } });

        expect(response.tip).toBe(0);
    });

    it("refuses a tip that is not 0 or a positive integer", async () => {
        await expect(mockRedeemPayment({ amount: 8000, tip: { amount: -1 } })).rejects.toThrow(
            "redeemPayment: tip.amount must be 0 (no tip) or a positive integer"
        );
        await expect(
            mockExtensionPayment({ paymentType: "integration", amount: 4250, tip: { amount: 2.5 } })
        ).rejects.toThrow("integrationPayment: tip.amount must be 0 (no tip) or a positive integer");
    });
});
