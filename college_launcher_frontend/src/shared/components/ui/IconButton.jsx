export default function IconButton({ icon: Icon }) {
  return (
    <button className="text-gray-600 hover:text-black transition">
      <Icon size={20} />
    </button>
  );
}