const AddressText = ({ address }) => (
    <address className="not-italic">
        <p className="font-semibold">{address.firstName} {address.lastName}</p>
        <p>{address.street}</p>
        <p>{address.city}, {address.state} {address.zipcode}</p>
        {address.country && address.country !== 'India' && <p>{address.country}</p>}
        <p className="price text-muted">{address.phone}</p>
    </address>
);

export default AddressText;
