import ProductCard from "../../components/product-cards/ProductCard"
import ProductInfo from "../../components/product-info/ProductInfo"

import {
  ivyAndElder,
  plantHaus,
  perfectView,
  epicTales,
  walkAngels,
  dangoDB,
  ad3lie,
} from "../../data/ProductData"

import "./products-page.scss"

const ProductsPage = () => {
  const productList = [
    ivyAndElder,
    plantHaus,
    perfectView,
    epicTales,
    walkAngels,
    dangoDB,
    ad3lie,
  ]

  return (
    <div id="products" className="products-page">
      <div className="products-page-container">
        <div className="products-page-header">
          <h2>OUR WORK</h2>
          <p>
            Software we've built, and sites we've built for others.
          </p>
        </div>
        {productList.map((product, index) => (
          <div
            key={index}
            className={
              product.id % 2 !== 0 ? "product-page-row" : "product-page-row-rev"
            }
          >
            {product.id % 2 !== 0 ? (
              <>
                <div className="product-page-container">
                  <ProductCard {...product} />
                </div>
                <div className="product-page-desc-container">
                  <ProductInfo {...product} />
                </div>
              </>
            ) : (
              <>
                <div className="product-page-desc-container">
                  <ProductInfo {...product} />
                </div>
                <div className="product-page-container">
                  <ProductCard {...product} />
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default ProductsPage
