import { emailKey } from "@final-commerce/common";
import { GetCustomers, GetCustomersParams, GetCustomersResponse } from "./types";
import { MOCK_CUSTOMERS, safeSerialize } from "../../demo/database";

export const mockGetCustomers: GetCustomers = async (params?: GetCustomersParams): Promise<GetCustomersResponse> => {
    console.log("[Mock] getCustomers called", params);
    if (params?.sameEmailAs !== undefined) return customerWithEmail(params);

    let customers = MOCK_CUSTOMERS;
    const query = params?.query || {};

    if (query.searchValue) {
        const search = String(query.searchValue).toLowerCase();
        customers = customers.filter(c => 
            c.firstName.toLowerCase().includes(search) || 
            c.lastName.toLowerCase().includes(search) ||
            c.email.toLowerCase().includes(search)
        );
    }

    return {
        customers: safeSerialize(customers),
        total: customers.length,
        timestamp: new Date().toISOString()
    };
};

/** Same refusal and text as the host; the same email is the same `emailKey` (common), as on the till. */
function customerWithEmail({ sameEmailAs, query, offset, limit }: GetCustomersParams): GetCustomersResponse {
    if (query !== undefined || offset !== undefined || limit !== undefined) {
        throw new Error("getCustomers: sameEmailAs takes no query, offset or limit");
    }
    const key = emailKey(sameEmailAs);
    const found = key ? MOCK_CUSTOMERS.filter((customer) => emailKey(customer.email) === key).slice(0, 1) : [];
    return { customers: safeSerialize(found), total: found.length, timestamp: new Date().toISOString() };
}

