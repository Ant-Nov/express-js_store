export const getPagination = (page, itemsNumber, itemsPerPage) => {
    const numberOfPages = itemsNumber <= itemsPerPage ? 1 : Math.ceil(itemsNumber / itemsPerPage);
    const pages = Array.from({ length: numberOfPages }, (_, i) => i + 1);
    const skip = (page - 1) * itemsPerPage;

    return { pages, skip };
}