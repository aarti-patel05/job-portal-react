// Create a reusable search bar component
const SearchBar = ({ onSearch }) => {
  return (
    <div>
      {/* Search input */}
      <input
        type="text"
        placeholder="Search jobs..."
        onChange={(event) => {
          onSearch(event.target.value)
        }}
      />
    </div>
  )
}

export default SearchBar