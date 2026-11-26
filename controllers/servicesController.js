const { services } = require('../data/store');

const getAllServices = (req, res) => {
  const { category, search, isFeatured } = req.query;

  let result = services;

  if (category && typeof category === 'string' && category.trim()) {
    const targetCategory = category.trim().toLowerCase();
    result = result.filter((s) => s.category.toLowerCase() === targetCategory);
  }

  if (search && typeof search === 'string' && search.trim()) {
    const query = search.trim().toLowerCase();
    result = result.filter(
      (s) =>
        s.title.toLowerCase().includes(query) ||
        s.category.toLowerCase().includes(query) ||
        s.description.toLowerCase().includes(query)
    );
  }

  if (isFeatured !== undefined) {
    if (String(isFeatured).toLowerCase() === 'true') {
      result = result.filter((s) => s.isFeatured === true);
    } else if (String(isFeatured).toLowerCase() === 'false') {
      result = result.filter((s) => s.isFeatured === false);
    }
  }

  return res.status(200).json(result);
};

const getServiceById = (req, res) => {
  const service = services.find((s) => s.id === req.params.id);
  if (!service) {
    return res.status(404).json({ message: 'Service not found' });
  }
  return res.status(200).json(service);
};

module.exports = {
  getAllServices,
  getServiceById,
};
